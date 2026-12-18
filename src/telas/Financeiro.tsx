import { useState } from 'react';
import { FileBarChart, ReceiptText } from 'lucide-react';
import { useInterface } from '../componentes/Contexto';
import { FormularioDemo } from '../componentes/Formularios';
import { Aviso, Botao, Campo, Painel, Selo, Titulo } from '../componentes/UI';
import { CaixaDemo, Gastos, PeriodoFinanceiro } from '../componentes/Movimentacoes';
import { centavos, reais } from '../dados/financeiro';

export function Financeiro() {
  const { ir, abrir, financeiro, setFinanceiro } = useInterface();
  const [aba, setAba] = useState('Competências');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [atleta, setAtleta] = useState('Pedro');
  const [inicio, setInicio] = useState('2027-08-01');
  const [fim, setFim] = useState('2027-08-31');
  const meses = financeiro.competencias[atleta];
  const total = meses.filter(m => selecionados.includes(m.mes) && m.estado === 'Pendente').reduce((t, m) => t + (centavos(m.valor) || 0), 0);
  const receber = () => abrir('Conferir recebimento', <Recebimento atleta={atleta} meses={selecionados} total={total} concluir={(data, forma) => {
    setFinanceiro(f => ({ ...f, competencias: { ...f.competencias, [atleta]: f.competencias[atleta].map(m => selecionados.includes(m.mes) && m.estado === 'Pendente' ? { ...m, estado: 'Pago', dataPagamento: data, forma } : m) } }));
    setSelecionados([]);
  }} />);
  return <>
    <Titulo titulo="Financeiro" descricao="Mensalidades e gastos. A participação continua livre." voltar={() => ir('mais')} acao={<Botao tipo="secundario" icon={FileBarChart} onClick={() => ir('relatorios')}>Relatório financeiro</Botao>} />
    <div className="abas abas-financeiro" aria-label="Seções financeiras">{['Competências', 'Caixa', 'Gastos', 'Tarifas e vínculos'].map(a => <button key={a} aria-pressed={a === aba} className={a === aba ? 'selecionado' : ''} onClick={() => setAba(a)}>{a}</button>)}</div>
    {['Caixa', 'Gastos'].includes(aba) && <PeriodoFinanceiro inicio={inicio} fim={fim} alterar={(i, f) => { setInicio(i); setFim(f); }} />}
    {aba === 'Competências' && <>
      <div className="filtros"><Campo titulo="Atleta"><select value={atleta} onChange={e => { setAtleta(e.target.value); setSelecionados([]); }}>{Object.keys(financeiro.competencias).map(n => <option key={n}>{n}</option>)}</select></Campo><Campo titulo="Ano de referência"><select><option>2027 · exemplo</option></select></Campo></div>
      <div className="resumo-financeiro"><div><span>Em aberto no exemplo</span><strong>{meses.filter(m => m.estado === 'Pendente').length} meses</strong><small>{meses.filter(m => m.estado === 'Pendente').map(m => `${m.mes} R$ ${m.valor}`).join(' · ') || 'Nenhuma pendência neste exemplo.'}</small></div><div><span>Último mês pago</span><strong>{meses.filter(m => m.estado === 'Pago').at(-1)?.mes || 'Nenhum'} / 2027</strong><small>Pagamento recente não quita meses anteriores</small></div></div>
      <Painel><div className="cabecalho-secao"><h2>Competências de {atleta}</h2><Selo tom="neutro">Valores históricos</Selo></div><div className="tabela-scroll"><table><caption className="sr-only">Mensalidades fictícias por mês de referência</caption><thead><tr><th>Selecionar</th><th>Mês</th><th>Valor</th><th>Situação</th><th>Ajustes</th></tr></thead><tbody>{meses.map(m => <tr key={m.mes}>
        <td><label className="check-tabela"><input type="checkbox" aria-label={`Selecionar ${m.mes}`} disabled={m.estado !== 'Pendente'} checked={selecionados.includes(m.mes)} onChange={e => setSelecionados(a => e.target.checked ? [...a, m.mes] : a.filter(x => x !== m.mes))} /></label></td><td><strong>{m.mes}</strong><small>{m.ano}</small></td><td>R$ {m.valor}</td><td><Selo tom={m.estado === 'Pago' ? 'verde' : m.estado === 'Pendente' ? 'ouro' : 'neutro'}>{m.estado}</Selo></td>
        <td>{m.estado === 'Pendente' ? <button className="link" onClick={() => abrir(`Isentar ${m.mes}`, <FormularioDemo campos={[{ titulo: 'Justificativa da isenção', obrigatorio: true, tipo: 'textarea' }]} aoConfirmar={() => { setFinanceiro(f => ({ ...f, competencias: { ...f.competencias, [atleta]: f.competencias[atleta].map(x => x.mes === m.mes && x.estado === 'Pendente' ? { ...x, estado: 'Isento' } : x) } })); setSelecionados(s => s.filter(x => x !== m.mes)); }} aviso="Isenção conserva o valor original e não entra como dinheiro recebido." />)}>Isentar</button> : <button className="link" onClick={() => abrir(`Revisar ${m.mes}`, <><p>{m.estado} · {reais(centavos(m.valor) || 0)} · {m.dataPagamento?.split('-').reverse().join('/') || 'Sem pagamento'} · {m.forma || 'Sem recebimento'}</p><FormularioDemo campos={[{ titulo: 'Tipo de revisão', opcoes: ['Correção de digitação', 'Devolução real', 'Revisão de isenção'] }, { titulo: 'Motivo', obrigatorio: true }, { titulo: 'Data efetiva', tipo: 'date', valor: '2027-08-05' }]} aviso="Exemplo de ajuste. Correção não cria saída fictícia; devolução real preserva entrada e saída vinculadas. A regra proposta será validada antes da implementação." /></>)}>Ver recibo / revisar</button>}</td>
      </tr>)}</tbody></table></div><div className="barra-final"><p>{selecionados.length ? `${selecionados.join(' e ')} · total do exemplo ${reais(total)}` : 'Selecione os meses pendentes para conferir um recebimento.'}</p><Botao icon={ReceiptText} disabled={!selecionados.length} onClick={receber}>Registrar pagamento</Botao></div></Painel>
      <Aviso>Sem vencimento fixo ou cobrança automática. Competências futuras serão mostradas separadamente; a cobrança de convidados segue pendente.</Aviso>
    </>}
    {aba === 'Caixa' && <><Aviso>O caixa usa a data do pagamento. O relatório por competência usa o mês de referência. Os dois totais não devem ser somados. Pendências e isenções não são receita.</Aviso><Painel><h2>Caixa do período</h2><CaixaDemo inicio={inicio} fim={fim} /></Painel><Painel><h2>Recebido no ano · exemplo</h2><p>{reais(Object.values(financeiro.competencias).flat().filter(m => m.estado === 'Pago' && m.dataPagamento?.startsWith(inicio.slice(0, 4))).reduce((t, m) => t + (centavos(m.valor) || 0), 0))}</p></Painel></>}
    {aba === 'Gastos' && <Gastos inicio={inicio} fim={fim} />}
    {aba === 'Tarifas e vínculos' && <Painel><h2>Tarifas por vigência</h2><div className="linha-resumo"><span>Janeiro a junho de 2027</span><strong>R$ 30,00</strong></div><div className="linha-resumo"><span>A partir de julho de 2027 · exemplo</span><strong>R$ 40,00</strong></div><p>Um reajuste futuro não reescreve meses passados nem pagamentos antecipados.</p><div className="grade-acoes"><Botao tipo="secundario" onClick={() => abrir('Nova vigência de mensalidade', <FormularioDemo campos={[{ titulo: 'A partir do mês', tipo: 'month', valor: '2027-07' }, { titulo: 'Valor em reais', valor: '40,00', obrigatorio: true }, { titulo: 'Motivo', obrigatorio: true }]} aviso="Os meses anteriores conservam a tarifa histórica. Valores antecipados divergentes exigem decisão." />)}>Configurar vigência</Botao><Botao tipo="secundario" onClick={() => ir('atletas')}>Conferir entrada e saída do elenco</Botao></div><Aviso tipo="atencao">Mês de entrada/saída exige decisão administrativa. Não assumir cobrança proporcional, devolução ou perda de crédito.</Aviso></Painel>}
  </>;
}

function Recebimento({ atleta, meses, total, concluir }: { atleta: string; meses: string[]; total: number; concluir: (data: string, forma: string) => void }) {
  const { fechar, avisar } = useInterface();
  const [valor, setValor] = useState((total / 100).toFixed(2).replace('.', ','));
  const [erro, setErro] = useState(false);
  const [conflito, setConflito] = useState(false);
  return <form onSubmit={e => { e.preventDefault(); if (centavos(valor) !== total) { setErro(true); return; } if (conflito) return; const d = new FormData(e.currentTarget); concluir(String(d.get('data')), String(d.get('forma'))); fechar(); avisar('Recebimento atualizado somente no exemplo em memória. Nenhum dinheiro foi movimentado.'); }}>
    <p>Atleta: {atleta} · Meses: <strong>{meses.join(' e ')} / 2027</strong></p><Aviso>Total deste exemplo: <strong>{reais(total)}</strong>. Confirme todos os meses antes de continuar.</Aviso>
    <Campo titulo="Forma de pagamento"><select name="forma"><option>Pix</option><option>Dinheiro</option></select></Campo><Campo titulo="Data real do pagamento"><input name="data" type="date" defaultValue="2027-08-05" required /></Campo><Campo titulo="Valor recebido (R$)"><input value={valor} onChange={e => setValor(e.target.value)} inputMode="decimal" /></Campo>
    {erro && <Aviso tipo="erro">O valor difere do total selecionado. Confira {reais(total)}; nenhum mês foi baixado.</Aviso>}<label className="opcao-check"><input type="checkbox" checked={conflito} onChange={e => setConflito(e.target.checked)} /> Simular mês já quitado por outro administrador.</label>{conflito && <Aviso tipo="erro">Conflito de exemplo: julho já tem recibo. O lote inteiro foi recusado; junho continua em aberto. Volte e selecione só o mês devido.</Aviso>}
    <div className="acoes-form"><Botao tipo="secundario" type="button" onClick={fechar}>Cancelar</Botao><Botao type="submit" disabled={conflito}>Confirmar pagamento simulado</Botao></div>
  </form>;
}
