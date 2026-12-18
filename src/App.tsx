import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Activity, ArrowUpRight, ChevronDown, CircleHelp, Home, ListChecks, MoreHorizontal, RotateCcw, Settings2, ShieldCheck, Trophy, UsersRound, Wifi } from 'lucide-react';
import { Contexto } from './componentes/Contexto';
import { AcessoDemo, ConfirmarDemo } from './componentes/Formularios';
import { Aviso, Botao, Dialogo, Vazio } from './componentes/UI';
import { atletasIniciais, jogoInicial, diaInicial } from './dados/exemplos';
import { financeiroInicial } from './dados/financeiro';
import type { Atleta, Cenario, Destino, JogoDemo } from './tipos/interface';
import { Inicio, Pelada } from './telas/Inicio';
import { Presencas, NovaPelada } from './telas/Presencas';
import { Equipes } from './telas/Equipes';
import { Quadra, Conferencia } from './telas/Quadra';
import { Sumula } from './telas/Sumula';
import { Mais, Atletas, Perfil, Historico } from './telas/Gestao';
import { Rankings } from './telas/Rankings';
import { Premiacao, Galeria } from './telas/Premiacao';
import { Financeiro } from './telas/Financeiro';
import { Relatorios } from './telas/Relatorios';
import { Configuracoes, Identidade } from './telas/Configuracoes';

const nomes: Record<Destino, string> = { inicio: 'Início', pelada: 'Pelada', presencas: 'Presenças', rankings: 'Rankings', mais: 'Mais', equipes: 'Equipes', quadra: 'Modo Quadra', sumula: 'Súmula', atletas: 'Atletas', perfil: 'Perfil do atleta', historico: 'Histórico', premiacao: 'Premiação', galeria: 'Galeria', financeiro: 'Financeiro', relatorios: 'Relatórios', configuracoes: 'Configurações', nova: 'Nova pelada', conferencia: 'Conferência', identidade: 'Identidade visual' };
const protegidos: Destino[] = ['rankings', 'atletas', 'perfil', 'historico', 'premiacao', 'galeria', 'financeiro', 'relatorios', 'configuracoes', 'nova'];
const navegacao = [{ id: 'inicio', label: 'Início', icon: Home }, { id: 'pelada', label: 'Pelada', icon: Activity }, { id: 'presencas', label: 'Presenças', icon: UsersRound }, { id: 'rankings', label: 'Rankings', icon: Trophy }, { id: 'mais', label: 'Mais', icon: MoreHorizontal }] as const;

export default function App() {
  const [destino, setDestino] = useState<Destino>('inicio');
  const [dia, setDia] = useState({ ...diaInicial });
  const [financeiro, setFinanceiro] = useState(financeiroInicial);
  const [cenario, setCenario] = useState<Cenario>('normal');
  const [jogo, setJogo] = useState<JogoDemo>(() => structuredClone(jogoInicial));
  const [atletas, atualizarAtletas] = useState<Atleta[]>(() => structuredClone(atletasIniciais));
  const setAtletas = useCallback((atualizar: Atleta[] | ((anteriores: Atleta[]) => Atleta[])) => atualizarAtletas(anteriores => {
    const novos = typeof atualizar === 'function' ? atualizar(anteriores) : atualizar;
    let ordem = Math.max(0, ...anteriores.map(a => a.ordem || 0));
    return novos.map(a => {
      // Recuperar a prontidão de um titular mantém sua vaga, sem criar um reserva duplicado.
      if (a.estado === 'Na fila' && a.equipe) return { ...a, estado: 'Em quadra' };
      return a.estado === 'Na fila' && anteriores.find(x => x.id === a.id)?.estado !== 'Na fila' ? { ...a, ordem: ++ordem } : a;
    });
  }), []);
  const [modoQuadra, setModoQuadra] = useState(false);
  const [atletaSelecionado, setAtletaSelecionado] = useState(5);
  const [modal, setModal] = useState<{ titulo: string; conteudo: ReactNode } | null>(null);
  const [toast, setToast] = useState('');
  const [mostrarCenarios, setMostrarCenarios] = useState(false);
  const [origemSumula, setOrigemSumula] = useState<Destino>('pelada');
  const main = useRef<HTMLElement>(null);
  const abrir = useCallback((titulo: string, conteudo: ReactNode) => setModal({ titulo, conteudo }), []);
  const fechar = useCallback(() => setModal(null), []);
  const avisar = useCallback((texto: string) => setToast(texto), []);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 6000); return () => window.clearTimeout(timer); }, [toast]);
  const mostrar = useCallback((d: Destino) => { setDestino(d); setCenario('normal'); if (window.location.hash.slice(1) !== d) window.history.pushState({ ftc: d }, '', `#${d}`); window.scrollTo({ top: 0 }); }, []);
  const ir = useCallback((d: Destino) => {
    if (modoQuadra && !['quadra', 'sumula', 'conferencia', 'equipes', 'presencas'].includes(d)) {
      abrir('Sair do Modo Quadra', <AcessoDemo area="saída" codigo liberar={() => { fechar(); setModoQuadra(false); mostrar('pelada'); }} />); return;
    }
    if (d === 'quadra') setModoQuadra(true);
    if (d === 'sumula') setOrigemSumula(destino);
    if (destino === 'sumula' && d === 'pelada' && modoQuadra) { mostrar(origemSumula); return; }
    if (protegidos.includes(d)) { setDestino('mais'); abrir(`Acesso a ${nomes[d]}`, <AcessoDemo area={nomes[d]} liberar={() => { fechar(); mostrar(d); }} />); return; }
    mostrar(d);
  }, [abrir, destino, fechar, modoQuadra, mostrar, origemSumula]);
  const irRef = useRef(ir); irRef.current = ir;
  useEffect(() => { const ler = () => { const hash = window.location.hash.slice(1) as Destino; if (hash in nomes) irRef.current(hash); }; ler(); window.addEventListener('hashchange', ler); return () => window.removeEventListener('hashchange', ler); }, []);
  useEffect(() => { document.title = `${nomes[destino]} · FTC 2027 · Demonstração`; main.current?.focus({ preventScroll: true }); }, [destino]);
  // A navegação nativa nunca restaura uma área de gestão já aberta na demonstração.
  useEffect(() => { const bloquear = () => { if (protegidos.includes(destino)) { fechar(); mostrar('inicio'); } }; window.addEventListener('pagehide', bloquear); const visibilidade = () => { if (document.hidden) bloquear(); }; document.addEventListener('visibilitychange', visibilidade); return () => { window.removeEventListener('pagehide', bloquear); document.removeEventListener('visibilitychange', visibilidade); }; }, [destino, fechar, mostrar]);
  const telas: Record<Destino, ReactNode> = { inicio: <Inicio />, pelada: <Pelada />, presencas: <Presencas />, rankings: <Rankings />, mais: <Mais />, equipes: <Equipes />, quadra: <Quadra />, sumula: <Sumula />, atletas: <Atletas />, perfil: <Perfil />, historico: <Historico />, premiacao: <Premiacao />, galeria: <Galeria />, financeiro: <Financeiro />, relatorios: <Relatorios />, configuracoes: <Configuracoes />, nova: <NovaPelada />, conferencia: <Conferencia />, identidade: <Identidade /> };
  const ativo = ['quadra', 'equipes', 'sumula', 'conferencia'].includes(destino) ? 'pelada' : navegacao.some(n => n.id === destino) ? destino : 'mais';
  const resetar = () => abrir('Reiniciar demonstração?', <ConfirmarDemo confirmar="Reiniciar exemplos" onConfirmar={() => { setDia({ ...diaInicial }); setFinanceiro(financeiroInicial()); setJogo(structuredClone(jogoInicial)); setAtletas(structuredClone(atletasIniciais)); setModoQuadra(false); mostrar('inicio'); avisar('Exemplos reiniciados. Nenhum dado foi gravado.'); }}><p>Os exemplos voltarão ao início. As alterações desta sessão serão descartadas.</p></ConfirmarDemo>);
  return <Contexto.Provider value={{ dia, setDia, financeiro, setFinanceiro, destino, ir, cenario, setCenario, jogo, setJogo, atletas, setAtletas, abrir, fechar, avisar, atletaSelecionado, setAtletaSelecionado, modoQuadra, setModoQuadra }}>
    <a href="#conteudo" className="pular" onClick={e => { e.preventDefault(); main.current?.focus(); }}>Pular para o conteúdo</a>
    <div className={`app ${modoQuadra ? 'modo-quadra' : ''}`}>
      {!modoQuadra && <aside className="lateral"><button className="marca" onClick={() => ir('inicio')} aria-label="FTC, ir ao Início"><img src="/escudo-ftc.jpg" alt="Escudo original FTC" /><span><strong>FTC<span>2027</span></strong><small>Futsal Tríplice Coroa</small></span></button><nav aria-label="Navegação principal">{navegacao.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => ir(id)} className={ativo === id ? 'ativo' : ''} aria-current={ativo === id ? 'page' : undefined}><Icon size={21} aria-hidden="true" /><span>{label}</span>{id === 'pelada' && <span className="ponto-navegacao" />}</button>)}</nav><div className="lateral-base"><span className="selo-temporada"><ShieldCheck size={18} /> Temporada 2027</span><p>O jogo em primeiro lugar.</p><button onClick={() => ir('identidade')}><CircleHelp size={17} /> Sobre esta prévia</button><small>Versão 0.1.0 · interface</small></div></aside>}
      <div className="area-principal"><header className="barra-topo"><div className="marca-mobile"><img src="/escudo-ftc.jpg" alt="" /><strong>FTC <span>2027</span></strong></div><div className="breadcrumb"><span>FTC 2027</span><span>/</span><strong>{nomes[destino]}</strong></div><div className="barra-topo-direita"><span className="conexao"><Wifi size={15} aria-hidden="true" />{cenario === 'offline' ? 'Sem rede · exemplo' : 'Conexão simulada'}</span><button className="perfil-admin" onClick={() => abrir('Sobre a demonstração', <><Aviso>Você está avaliando a interface com dados inventados. Nenhuma conta foi criada.</Aviso><p>Todos os estados de acesso, gravação e envio são simulações visuais. Atualizar a página reinicia os exemplos.</p><Botao tipo="secundario" onClick={fechar}>Entendi</Botao></>)} aria-label="Informações do perfil de demonstração"><span>CA</span><div><strong>Administrador</strong><small>Perfil de demonstração</small></div><ChevronDown size={14} /></button></div></header>
      <div className="faixa-demo"><span><span className="ponto" /> Demonstração · dados fictícios</span><button onClick={() => setMostrarCenarios(!mostrarCenarios)} aria-expanded={mostrarCenarios}><Settings2 size={15} /> Testar cenários <ChevronDown size={14} /></button></div>
      {mostrarCenarios && <section className="painel-cenarios" aria-label="Cenários da demonstração"><label>Cenário visual<select value={cenario} onChange={e => setCenario(e.target.value as Cenario)}>{[['normal', 'Padrão'], ['carregando', 'Carregando'], ['vazio', 'Lista vazia'], ['erro', 'Erro'], ['offline', 'Sem rede'], ['pendente', 'Salvamento pendente'], ['recuperacao', 'Recuperação'], ['conflito', 'Conflito']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label><Botao tipo="secundario" icon={RotateCcw} onClick={resetar}>Reiniciar exemplos</Botao><button className="link" onClick={() => ir('identidade')}>Ver identidade visual <ArrowUpRight size={15} /></button></section>}
      <main ref={main} id="conteudo" tabIndex={-1} className={`conteudo ${destino === 'quadra' ? 'conteudo-quadra' : ''}`}>
        {cenario === 'carregando' ? <div aria-busy="true" aria-label="Carregando exemplo" className="carregando"><h1>Carregando exemplo</h1><div /><div /><Botao tipo="secundario" onClick={() => setCenario('normal')}>Concluir carregamento simulado</Botao></div> : cenario === 'vazio' ? <Vazio titulo="Nenhum registro neste exemplo" descricao="Tente outro período ou volte ao exemplo preenchido para continuar a revisão." acao={<Botao onClick={() => setCenario('normal')}>Mostrar exemplo preenchido</Botao>} /> : cenario === 'erro' ? <Vazio titulo="Não foi possível carregar o exemplo" descricao="Falha de conexão simulada. Seus exemplos continuam nesta sessão. Código: DEMO-01." acao={<Botao onClick={() => setCenario('normal')}>Tentar novamente</Botao>} /> : <>{cenario === 'offline' && <Aviso tipo="atencao">Sem rede · cenário simulado. Na versão definitiva, apenas a pelada preparada poderá ser operada offline. Gestão exige conexão e autenticação.</Aviso>}{cenario === 'pendente' && <Aviso tipo="atencao">Lance pendente · exemplo não salvo. Nesta prévia, nenhum registro é persistido.</Aviso>}{cenario === 'recuperacao' && <Aviso tipo="atencao">Recuperação simulada: rascunho de gol Azul às 05:28. <button className="link" onClick={() => { setCenario('normal'); avisar('Rascunho recuperado apenas como exemplo visual.'); }}>Simular recuperação administrativa</button></Aviso>}{cenario === 'conflito' && <Aviso tipo="erro">Conflito simulado: o aparelho anterior tem três lances para conferência. <button className="link" onClick={() => abrir('Conferir diferenças', <><p>Exemplo: gol de Lucas às 05:28 em revisão diferente. Nenhum lote será aplicado automaticamente.</p><FormularioConflito onDone={() => { fechar(); setCenario('normal'); avisar('Conciliação simulada. Nenhum servidor foi alterado.'); }} /></>)}>Conferir diferenças</button></Aviso>}{cenario === 'offline' && protegidos.includes(destino) ? <Vazio titulo="Esta área exige internet" descricao="Rankings e gestão ficam indisponíveis sem rede. A operação da pelada preparada continua separada." acao={<Botao onClick={() => { setCenario('normal'); ir('pelada'); }}>Voltar à pelada</Botao>} /> : telas[destino]}</>}
      </main><footer className="rodape"><span>Futsal Tríplice Coroa</span><span>Prévia local · aguardando avaliação da interface</span></footer></div>
      {!modoQuadra && <nav className="navegacao-mobile" aria-label="Navegação do celular">{navegacao.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => ir(id)} className={ativo === id ? 'ativo' : ''} aria-current={ativo === id ? 'page' : undefined}><Icon size={22} aria-hidden="true" /><span>{label}</span></button>)}</nav>}
    </div>{modal && <Dialogo titulo={modal.titulo} fechar={fechar}>{modal.conteudo}</Dialogo>}{toast && <div className="toast" role="status"><ListChecks size={20} aria-hidden="true" />{toast}<button aria-label="Fechar aviso" onClick={() => setToast('')}>×</button></div>}
  </Contexto.Provider>;
}
function FormularioConflito({ onDone }: { onDone: () => void }) { return <form onSubmit={e => { e.preventDefault(); onDone(); }}><label className="campo">Decisão<select><option>Vincular a lance existente</option><option>Aceitar como correção</option><option>Rejeitar com motivo</option></select></label><label className="campo">Motivo<textarea required placeholder="Justificativa do exemplo" /></label><Botao type="submit">Confirmar decisão simulada</Botao></form>; }
