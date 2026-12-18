import type { FinanceiroDemo } from '../tipos/interface';
import { mesesFinanceiros } from './exemplos';

// Apenas aritmética da demonstração descartável. Nenhum cálculo oficial ou persistência.
export function centavos(valor: string): number | null {
  const limpo = valor.trim();
  if (!/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(limpo)) return null;
  const [reais, fracao = ''] = limpo.replaceAll('.', '').split(',');
  const total = Number(reais) * 100 + Number(fracao.padEnd(2, '0'));
  return Number.isSafeInteger(total) && total <= 999999999 ? total : null;
}
export const reais = (valor: number) => (valor / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const financeiroInicial = (): FinanceiroDemo => ({
  competencias: Object.fromEntries(['Pedro', 'Lucas', 'Caio'].map(nome => [nome, mesesFinanceiros.map(m => {
    const pagoAnterior = (nome === 'Lucas' && m.mes === 'Junho') || (nome === 'Caio' && ['Junho', 'Julho'].includes(m.mes));
    return { ...m, ...(pagoAnterior ? { estado: 'Pago', dataPagamento: '2027-07-05', forma: 'Dinheiro' } : m.estado === 'Pago' ? { dataPagamento: '2027-08-05', forma: 'Pix' } : {}) };
  })])),
  gastos: [],
});
// Os três pagamentos de agosto somam R$ 120,00. Demais situações nunca entram na receita.
export function movimentacoes(financeiro: FinanceiroDemo, inicio: string, fim: string) {
  if (!inicio || !fim || inicio > fim) return [];
  const entradas = Object.entries(financeiro.competencias).flatMap(([nome, meses]) => meses.filter(m => m.estado === 'Pago' && m.dataPagamento && m.dataPagamento >= inicio && m.dataPagamento <= fim).map(m => ({ id: `${nome}-${m.mes}`, data: m.dataPagamento!, descricao: `${nome} · ${m.mes}/${m.ano}`, categoria: 'Mensalidade', forma: m.forma || 'Pix', centavos: centavos(m.valor) || 0, tipo: 'Entrada' as const, cancelado: false })));
  const gastos = financeiro.gastos.filter(g => g.data >= inicio && g.data <= fim).map(g => ({ ...g, tipo: 'Gasto' as const }));
  return [...entradas, ...gastos].sort((a, b) => b.data.localeCompare(a.data) || a.id.localeCompare(b.id));
}
