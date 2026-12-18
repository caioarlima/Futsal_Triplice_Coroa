import { useState } from 'react';
import { ArrowRight, FileBarChart } from 'lucide-react';
import { useInterface } from '../componentes/Contexto';
import { Aviso, Avatar, Botao, Campo, Painel, Selo, Titulo, Vazio } from '../componentes/UI';
import { indicadores } from '../dados/exemplos';
import { rankingsDemo } from '../dados/rankings';

export function Rankings() {
  const { ir, abrir } = useInterface();
  const [indicador, setIndicador] = useState('Artilharia');
  const [periodo, setPeriodo] = useState('Ano');
  const [recorte, setRecorte] = useState('2027');
  const goleiro = ['Menor média sofrida', 'Jogos sem sofrer'].includes(indicador);
  const vazio = recorte.includes('sem dados') || recorte.startsWith('2026');
  const lista = vazio ? [] : rankingsDemo[indicador];
  const periodos = periodo === 'Mês' ? ['Janeiro 2027', 'Fevereiro 2027 · sem dados'] : periodo === 'Ano' ? ['2027', '2026 · histórico opcional'] : ['Histórico disponível'];
  return <><Titulo titulo="Rankings" descricao="Os números da temporada. O acesso permanece reservado." voltar={() => ir('mais')} acao={<Botao tipo="secundario" icon={FileBarChart} onClick={() => ir('relatorios')}>Relatórios</Botao>} />
    <div className="ranking-layout"><aside className="painel indicadores"><h2>Indicadores</h2>{indicadores.map(i => <button key={i} onClick={() => setIndicador(i)} className={indicador === i ? 'selecionado' : ''}>{i}<ArrowRight size={16} aria-hidden="true" /></button>)}</aside>
      <div><Painel><div className="cabecalho-secao"><h2>{indicador}</h2><Selo tom="azul">Exemplo fictício</Selo></div><div className="filtros"><div className="segmentado">{['Mês', 'Ano', 'Geral'].map(p => <button key={p} className={periodo === p ? 'selecionado' : ''} onClick={() => { setPeriodo(p); setRecorte(p === 'Mês' ? 'Janeiro 2027' : p === 'Ano' ? '2027' : 'Histórico disponível'); }}>{p}</button>)}</div><Campo titulo="Período"><select value={recorte} onChange={e => setRecorte(e.target.value)}>{periodos.map(p => <option key={p}>{p}</option>)}</select></Campo></div>
        {vazio ? <Vazio titulo="Sem dados neste período" descricao="O exemplo não contém indicadores comparáveis neste recorte. Escolha janeiro ou 2027 para continuar." /> : <div className="tabela-scroll"><table><caption className="sr-only">Ranking fictício de {indicador}</caption><thead><tr><th>Pos.</th><th>Atleta</th><th>{indicador}</th><th>Jogos</th><th>Base</th></tr></thead><tbody>{lista.map((a, i) => <tr key={a.nome}><td><span className={i === 0 ? 'posicao primeiro' : 'posicao'}>{a.valor === '—' ? '—' : i + 1}</span></td><td><div className="nome-atleta"><Avatar nome={a.nome} cor={goleiro ? 'roxo' : 'azul'} /><span><strong>{a.nome}</strong><small>{a.vinculo}</small></span></div></td><td><strong className="valor-ranking">{a.valor}</strong></td><td>{a.jogos}</td><td><button className="link texto-pequeno" onClick={() => abrir(`Base de ${a.nome}`, <><p>Período: {recorte} · exemplo fictício.</p><p>{a.base}</p><Aviso>Dados ausentes são exibidos como “sem dados”. Nome, valor e cobertura pertencem ao mesmo snapshot de apresentação.</Aviso></>)}>Ver cobertura</button></td></tr>)}</tbody></table></div>}
        <p className="nota-painel">{goleiro ? 'Média sofrida em ordem crescente. Sem partidas completas no gol, o percentual sem sofrer fica sem dados.' : 'Todos os atletas permanecem visíveis. Presença desempata quando aplicável; menos jogos não dá vantagem na artilharia.'}</p></Painel><Aviso>Rankings esportivos e notas de premiação são consultas distintas. Nenhuma fórmula oficial é executada nesta prévia.</Aviso></div>
    </div></>;
}
