import { useRef, useState } from 'react';
import { useInterface } from './Contexto';
import { Aviso, Botao, Camisa, Campo } from './UI';
import type { Atleta, Equipe } from '../tipos/interface';

export const reservasProntos = (atletas: Atleta[], funcao: Atleta['posicao']) => atletas.filter(a => !a.equipe && a.posicao === funcao && a.estado === 'Na fila' && a.vinculo !== 'Inativo').sort((a, b) => (a.ordem || 0) - (b.ordem || 0));

export function Substituicao({ equipeInicial = 'Azul' }: { equipeInicial?: Equipe }) {
  const { atletas, setAtletas, fechar, avisar } = useInterface();
  const [equipe, setEquipe] = useState<Equipe>(equipeInicial);
  const [funcao, setFuncao] = useState<Atleta['posicao']>('Linha');
  const [sai, setSai] = useState<number>();
  const [entra, setEntra] = useState<number>();
  const [busca, setBusca] = useState('');
  const [motivo, setMotivo] = useState('Saída voluntária');
  const confirmado = useRef(false);
  const emQuadra = atletas.filter(a => a.equipe === equipe && a.posicao === funcao && a.estado === 'Em quadra');
  const fila = reservasProntos(atletas, funcao);
  const saida = emQuadra.find(a => a.id === sai);
  const entrada = fila.find(a => a.id === entra);
  const limpar = () => { setSai(undefined); setEntra(undefined); setBusca(''); };
  const confirmar = () => {
    if (confirmado.current || !saida || !entrada) return;
    confirmado.current = true;
    setAtletas(anteriores => {
      const s = anteriores.find(a => a.id === sai && a.equipe === equipe && a.posicao === funcao && a.estado === 'Em quadra');
      const e = reservasProntos(anteriores, funcao).find(a => a.id === entra);
      if (!s || !e) return anteriores;
      const fim = Math.max(0, ...anteriores.map(a => a.ordem || 0)) + 1;
      return anteriores.map(a => a.id === s.id ? { ...a, equipe: undefined, estado: motivo === 'Indisponibilidade' ? 'Indisponível' : 'Na fila', ordem: fim } : a.id === e.id ? { ...a, equipe, estado: 'Em quadra' } : a);
    });
    fechar(); avisar('Substituição confirmada no exemplo. Placar, relógio, lances e sequência dos times preservados.');
  };
  const pessoa = (a: Atleta, entrada: boolean, ordem?: number) => <button type="button" className="atleta-troca" key={a.id} aria-label={`${entrada ? 'Entra' : 'Sai'} ${a.nome}`} aria-pressed={(entrada ? entra : sai) === a.id} onClick={() => entrada ? setEntra(a.id) : setSai(a.id)}><Camisa pequena cor={a.posicao === 'Goleiro' ? (equipe === 'Azul' ? 'roxo' : 'verde') : equipe === 'Azul' ? 'azul' : 'amarelo'} /><span><strong>{a.nome}</strong><small>{a.posicao} · {a.camisa === null ? 'Sem número' : `Camisa ${a.camisa}`}{entrada ? ` · ${ordem}º na espera` : ' · Em quadra'}</small></span><span className="marca-selecao">{(entrada ? entra : sai) === a.id ? 'Selecionado' : entrada ? 'Entra' : 'Sai'}</span></button>;
  return <div className={`substituicao time-${equipe.toLowerCase()}`}><p>Escolha a função, o time, quem sai e um reserva pronto.</p>
    <fieldset className="funcoes-substituicao"><legend>Função da substituição</legend><div>{(['Linha', 'Goleiro'] as const).map(f => <label key={f}><input type="radio" name="funcao-substituicao" value={f} checked={funcao === f} onChange={() => { setFuncao(f); limpar(); }} /><span>{f}</span></label>)}</div></fieldset>
    <div className="times-substituicao" aria-label="Time da substituição">{(['Azul', 'Amarelo'] as const).map(t => <button key={t} className={`time-${t.toLowerCase()}`} type="button" aria-pressed={equipe === t} onClick={() => { setEquipe(t); limpar(); }}><Camisa pequena cor={funcao === 'Goleiro' ? (t === 'Azul' ? 'roxo' : 'verde') : t === 'Azul' ? 'azul' : 'amarelo'} /><span>Time {t}<small>{equipe === t ? 'Selecionado' : 'Selecionar'}</small></span></button>)}</div>
    <p className="texto-pequeno">{funcao === 'Goleiro' ? `Fila dos goleiros, independente da linha. O reserva escolhido assume o gol do Time ${equipe}.` : `Reservas de linha na ordem de espera para o Time ${equipe}.`}</p>
    <div className="listas-substituicao"><section aria-label="Atletas em quadra"><h3>1. Quem sai</h3>{emQuadra.map(a => pessoa(a, false))}</section><section aria-label="Reservas disponíveis"><h3>2. Quem entra</h3>{fila.length > 4 && <Campo titulo="Buscar reserva"><input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Nome ou camisa" /></Campo>}{fila.filter(a => `${a.nome} ${a.camisa || ''}`.toLocaleLowerCase().includes(busca.toLocaleLowerCase())).map(a => pessoa(a, true, fila.indexOf(a) + 1))}{!fila.length && <Aviso tipo="atencao">{funcao === 'Goleiro' ? 'Nenhum goleiro reserva disponível.' : 'Nenhum substituto disponível para a linha.'} Quem está jogando, indisponível ou se preparando não pode entrar.</Aviso>}{fila.length > 0 && busca && !fila.some(a => `${a.nome} ${a.camisa || ''}`.toLocaleLowerCase().includes(busca.toLocaleLowerCase())) && <p>Nenhum reserva encontrado. Tente outro nome ou camisa.</p>}</section></div>
    <Campo titulo="Motivo operacional"><select value={motivo} onChange={e => setMotivo(e.target.value)}><option>Saída voluntária</option><option>Indisponibilidade</option></select></Campo><p className="texto-pequeno">Quem sai voluntariamente vai ao fim da sua fila. O rodízio do gol é independente da linha; a sequência dos times continua.</p>
    {saida && entrada && <section className="resumo-substituicao" aria-live="polite"><div className="time-resumo"><Camisa pequena cor={funcao === 'Goleiro' ? (equipe === 'Azul' ? 'roxo' : 'verde') : equipe === 'Azul' ? 'azul' : 'amarelo'} /><h3>Time {equipe} · {funcao}</h3></div><p><span>Sai</span><strong>{saida.nome}</strong></p><p><span>Entra</span><strong>{entrada.nome}</strong></p></section>}
    <div className="acoes-form"><Botao tipo="secundario" onClick={fechar}>Cancelar</Botao><Botao disabled={!saida || !entrada} onClick={confirmar}>Confirmar substituição</Botao></div>
  </div>;
}
