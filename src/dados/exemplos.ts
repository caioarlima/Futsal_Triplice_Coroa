import type { Atleta, JogoDemo } from '../tipos/interface';
export const diaInicial = { numero: 5, data: '2027-01-31', observacao: '', minutos: '10' };

// Todos os nomes, resultados e valores são inventados para a revisão visual.
export const atletasIniciais: Atleta[] = ([
  { id: 1, nome: 'João', camisa: 1, posicao: 'Goleiro', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 2, nome: 'Igor', camisa: 12, posicao: 'Goleiro', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 3, nome: 'Henrique', camisa: 22, posicao: 'Goleiro', vinculo: 'Fixo', estado: 'Na fila' },
  { id: 4, nome: 'Marcos', camisa: 24, posicao: 'Goleiro', vinculo: 'Convidado', estado: 'Ausente' },
  { id: 5, nome: 'Lucas', camisa: 7, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 6, nome: 'Pedro', camisa: 10, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 7, nome: 'Caio', camisa: 8, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 8, nome: 'Rafael', camisa: 11, posicao: 'Linha', vinculo: 'Convidado', estado: 'Em quadra' },
  { id: 9, nome: 'Vinícius', camisa: 9, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 10, nome: 'Gustavo', camisa: 6, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 11, nome: 'Diego', camisa: 5, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 12, nome: 'Vitor', camisa: 14, posicao: 'Linha', vinculo: 'Fixo', estado: 'Em quadra' },
  { id: 13, nome: 'Bruno', camisa: 17, posicao: 'Linha', vinculo: 'Fixo', estado: 'Na fila' },
  { id: 14, nome: 'André', camisa: 20, posicao: 'Linha', vinculo: 'Fixo', estado: 'Na fila' },
  { id: 15, nome: 'Felipe', camisa: 21, posicao: 'Linha', vinculo: 'Fixo', estado: 'Na fila' },
  { id: 16, nome: 'Tiago', camisa: 23, posicao: 'Linha', vinculo: 'Fixo', estado: 'Na fila' },
  { id: 17, nome: 'Gabriel', camisa: 19, posicao: 'Linha', vinculo: 'Fixo', estado: 'Ausente' },
  { id: 18, nome: 'Matheus', camisa: null, posicao: 'Linha', vinculo: 'Inativo', estado: 'Ausente' },
] as Atleta[]).map((a, i) => ({ ...a, ordem: i + 1, equipe: a.estado === 'Em quadra' ? ([1,5,6,7,8].includes(a.id) ? 'Azul' : 'Amarelo') : undefined }));
export const jogoInicial: JogoDemo = {
  sequencias: { Azul: 1, Amarelo: 2 },
  azul: 2, amarelo: 1, numero: 4, tempo: '04:32', rodando: true, fase: 'Em jogo', ultima: false,
  lances: [
    { id: 1, autor: 'Pedro', equipe: 'Azul', tempo: '01:18', goleiro: 'Igor', contra: false },
    { id: 2, autor: 'Vinícius', equipe: 'Amarelo', tempo: '02:46', goleiro: 'João', contra: false },
    { id: 3, autor: 'Lucas', equipe: 'Azul', tempo: '05:28', goleiro: 'Igor', contra: false },
  ],
};
export const indicadores = ['Artilharia', 'Menor média sofrida', 'Jogos sem sofrer', 'Mais presentes', 'Mais faltosos', 'Mais vitórias', 'Aproveitamento', 'Gols contra'];
export const resultados = [
  { n: 1, azul: 3, amarelo: 1, tipo: 'Normal', duracao: '10:00' },
  { n: 2, azul: 2, amarelo: 3, tipo: 'Gol de ouro', duracao: '11:14' },
  { n: 3, azul: 1, amarelo: 2, tipo: 'Normal', duracao: '10:00' },
];
export const rankingExemplo = [
  { nome: 'Pedro', gols: 32, jogos: 38, presencas: 12, vitorias: 24, aproveitamento: '68,42%', media: '0,84', nota: '7,85', precisa: false },
  { nome: 'Lucas', gols: 28, jogos: 7, presencas: 4, vitorias: 5, aproveitamento: '76,19%', media: '4,00', nota: '8,20', precisa: true },
  { nome: 'Caio', gols: 24, jogos: 45, presencas: 11, vitorias: 26, aproveitamento: '64,44%', media: '0,53', nota: '7,85', precisa: false },
  { nome: 'Vinícius', gols: 21, jogos: 36, presencas: 12, vitorias: 20, aproveitamento: '62,04%', media: '0,58', nota: '7,21', precisa: false },
  { nome: 'Rafael', gols: 18, jogos: 24, presencas: 8, vitorias: 12, aproveitamento: '58,33%', media: '0,75', nota: '7,10', precisa: false },
];
export const mesesFinanceiros = [
  { mes: 'Junho', ano: 2027, valor: '30,00', estado: 'Pendente' },
  { mes: 'Julho', ano: 2027, valor: '40,00', estado: 'Pendente' },
  { mes: 'Agosto', ano: 2027, valor: '40,00', estado: 'Pago' },
  { mes: 'Setembro', ano: 2027, valor: '40,00', estado: 'Isento' },
];
export const relatorios = ['Súmula do dia', 'Rankings', 'Ficha de atleta', 'Presença e faltas', 'Resultados anuais', 'Mensalidades', 'Premiação oficial'];
