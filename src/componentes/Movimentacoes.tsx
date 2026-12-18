import { useRef, useState } from 'react';
import { useInterface } from './Contexto';
import { Aviso, Botao, Campo, Painel, Selo } from './UI';
import { centavos, movimentacoes, reais } from '../dados/financeiro';
import type { GastoDemo } from '../tipos/interface';

export function PeriodoFinanceiro({ inicio, fim, alterar }: { inicio: string; fim: string; alterar: (inicio: string, fim: string) => void }) {
  return <div className="dois-campos periodo-financeiro"><Campo titulo="De"><input type="date" value={inicio} onChange={e => alterar(e.target.value, fim)} required /></Campo><Campo titulo="Até"><input type="date" value={fim} onChange={e => alterar(inicio, e.target.value)} required /></Campo>{(!inicio || !fim || inicio > fim) && <Aviso tipo="erro">Informe um período válido: a data inicial deve ser anterior ou igual à final.</Aviso>}</div>;
}

export function CaixaDemo({ inicio, fim }: { inicio: string; fim: string }) {
  const { financeiro } = useInterface();
  const linhas = movimentacoes(financeiro, inicio, fim);
  const entradas = linhas.filter(l => l.tipo === 'Entrada').reduce((t, l) => t + l.centavos, 0);
  const gastos = linhas.filter(l => l.tipo === 'Gasto' && !l.cancelado).reduce((t, l) => t + l.centavos, 0);
  return <><div className="totais-caixa"><div><span>Total de entradas</span><strong>{reais(entradas)}</strong></div><div><span>Total de gastos</span><strong>{reais(gastos)}</strong></div><div><span>Saldo do período</span><strong>{reais(entradas - gastos)}</strong></div></div><h3>Histórico de movimentações</h3>{linhas.length ? linhas.map(l => <article className="movimentacao" key={l.id}><div><Selo tom={l.cancelado ? 'neutro' : l.tipo === 'Entrada' ? 'verde' : 'ouro'}>{l.cancelado ? 'Gasto cancelado' : l.tipo}</Selo><strong>{l.descricao}</strong><small>{l.data.split('-').reverse().join('/')} · {l.categoria} · {l.forma}</small></div><strong>{l.cancelado ? 'Fora do saldo · ' : l.tipo === 'Gasto' ? '− ' : '+ '}{reais(l.centavos)}</strong></article>) : <p>Nenhuma movimentação neste período.</p>}<p className="texto-pequeno">Somente pagamentos recebidos e gastos ativos. Mensalidades pendentes e isentas ficam fora da receita. Valores fictícios em memória.</p></>;
}

function FormularioGasto({ gasto }: { gasto?: GastoDemo }) {
  const { setFinanceiro, fechar, avisar } = useInterface();
  const [dados, setDados] = useState({ data: gasto?.data || '2027-08-05', descricao: gasto?.descricao || '', categoria: gasto?.categoria || 'Material esportivo', valor: gasto ? (gasto.centavos / 100).toFixed(2).replace('.', ',') : '', forma: gasto?.forma || 'Pix' });
  const [revisao, setRevisao] = useState(false);
  const [erro, setErro] = useState('');
  const enviado = useRef(false);
  const alterar = (campo: keyof typeof dados, valor: string) => { setDados(d => ({ ...d, [campo]: valor })); setErro(''); };
  const valor = centavos(dados.valor);
  const confirmar = () => {
    if (enviado.current || !valor) return;
    enviado.current = true;
    const novo: GastoDemo = { id: gasto?.id || crypto.randomUUID(), data: dados.data, descricao: dados.descricao.trim(), categoria: dados.categoria, centavos: valor, forma: dados.forma, cancelado: false };
    setFinanceiro(f => ({ ...f, gastos: gasto ? f.gastos.map(g => g.id === gasto.id && !g.cancelado ? novo : g) : [...f.gastos, novo] }));
    fechar(); avisar(gasto ? 'Gasto editado somente na demonstração.' : 'Gasto cadastrado somente na demonstração.');
  };
  if (revisao) return <><h3>{gasto ? 'Conferir edição' : 'Conferir novo gasto'}</h3><dl className="resumo-gasto"><dt>Data</dt><dd>{dados.data.split('-').reverse().join('/')}</dd><dt>Descrição</dt><dd>{dados.descricao}</dd><dt>Categoria</dt><dd>{dados.categoria}</dd><dt>Valor</dt><dd>{reais(valor || 0)}</dd><dt>Forma de pagamento</dt><dd>{dados.forma}</dd></dl><div className="acoes-form"><Botao tipo="secundario" onClick={fechar}>Cancelar</Botao><Botao tipo="secundario" onClick={() => setRevisao(false)}>Voltar à edição</Botao><Botao onClick={confirmar}>{gasto ? 'Confirmar edição' : 'Confirmar cadastro'}</Botao></div></>;
  return <form onSubmit={e => { e.preventDefault(); if (!dados.descricao.trim()) { setErro('Informe uma descrição.'); return; } if (!valor) { setErro('Informe um valor maior que zero, com até duas casas decimais, como 35,00. Limite: R$ 9.999.999,99.'); return; } setRevisao(true); }}><Campo titulo="Data"><input type="date" value={dados.data} onChange={e => alterar('data', e.target.value)} required /></Campo><Campo titulo="Descrição"><input value={dados.descricao} onChange={e => alterar('descricao', e.target.value)} maxLength={240} required autoComplete="off" /></Campo><Campo titulo="Categoria"><select value={dados.categoria} onChange={e => alterar('categoria', e.target.value)}><option>Material esportivo</option><option>Quadra</option><option>Arbitragem</option><option>Água e alimentação</option><option>Outros</option></select></Campo><Campo titulo="Valor em reais"><input value={dados.valor} onChange={e => alterar('valor', e.target.value)} inputMode="decimal" placeholder="0,00" required aria-describedby="orientacao-valor" /></Campo><p id="orientacao-valor" className="texto-pequeno">Use vírgula para os centavos. Exemplo: 35,00.</p><Campo titulo="Forma de pagamento"><select value={dados.forma} onChange={e => alterar('forma', e.target.value)}><option>Pix</option><option>Dinheiro</option><option>Débito</option><option>Crédito</option><option>Transferência</option></select></Campo>{erro && <Aviso tipo="erro">{erro}</Aviso>}<div className="acoes-form"><Botao tipo="secundario" type="button" onClick={fechar}>Cancelar</Botao><Botao type="submit">Revisar gasto</Botao></div></form>;
}

function CancelarGasto({ gasto }: { gasto: GastoDemo }) {
  const { setFinanceiro, fechar, avisar } = useInterface();
  const enviado = useRef(false);
  return <><p>Cancelar <strong>{gasto.descricao}</strong> de <strong>{reais(gasto.centavos)}</strong>?</p><Aviso tipo="atencao">O gasto ficará no histórico como cancelado e sairá do total de gastos. Isso não realiza devolução nem movimenta dinheiro.</Aviso><div className="acoes-form"><Botao tipo="secundario" onClick={fechar}>Cancelar</Botao><Botao tipo="perigo" onClick={() => { if (enviado.current) return; enviado.current = true; setFinanceiro(f => ({ ...f, gastos: f.gastos.map(g => g.id === gasto.id ? { ...g, cancelado: true } : g) })); fechar(); avisar('Gasto cancelado na demonstração. Histórico preservado.'); }}>Confirmar cancelamento</Botao></div></>;
}

export function Gastos({ inicio, fim }: { inicio: string; fim: string }) {
  const { financeiro, abrir } = useInterface();
  const gastos = financeiro.gastos.filter(g => g.data >= inicio && g.data <= fim).slice().sort((a, b) => b.data.localeCompare(a.data));
  return <Painel><div className="cabecalho-secao"><h2>Gastos do período</h2><Botao onClick={() => abrir('Cadastrar gasto', <FormularioGasto />)}>Cadastrar gasto</Botao></div>{gastos.length ? gastos.map(g => <article className="movimentacao" key={g.id}><div><Selo tom={g.cancelado ? 'neutro' : 'ouro'}>{g.cancelado ? 'Cancelado' : 'Ativo'}</Selo><strong>{g.descricao}</strong><small>{g.data.split('-').reverse().join('/')} · {g.categoria} · {g.forma}</small></div><strong>{reais(g.centavos)}</strong>{!g.cancelado && <div className="acoes-movimentacao"><Botao tipo="secundario" onClick={() => abrir('Editar gasto', <FormularioGasto gasto={g} />)}>Editar gasto</Botao><Botao tipo="secundario" onClick={() => abrir('Cancelar gasto?', <CancelarGasto gasto={g} />)}>Cancelar gasto</Botao></div>}</article>) : <p>Nenhum gasto neste período. Cadastre um gasto fictício para conferir o saldo.</p>}</Painel>;
}
