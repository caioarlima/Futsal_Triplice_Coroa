const nomesGoleiros = ['André Valença', 'Caetano Luz', 'Léo Marinho', 'Nicolas Duarte']
const nomesLinha = [
  'Breno Nogueira', 'Davi Ferraz', 'Enzo Carvalho', 'Felipe Nascimento',
  'Gabriel Monteiro', 'Heitor Braga', 'Ícaro Tavares', 'João Siqueira',
  'Lucas de Almeida Ribeiro', 'Mateus Viana', 'Otávio Leal', 'Rafael Pires',
]

function montarAtletas(nomes, posicao) {
  return nomes.map((nome, i) => ({ id: `${posicao}-${i + 1}`, nome, posicao }))
}

const goleiros = montarAtletas(nomesGoleiros, 'goleiro')
const jogadores = montarAtletas(nomesLinha, 'linha')

export const atletasDeTeste = [...goleiros, ...jogadores]

export const cenarios = [[8, 2], [9, 2], [10, 2], [13, 3], [14, 4]].map(([total, gols]) => ({
  total,
  gols,
  presentes: [...goleiros.slice(0, gols), ...jogadores.slice(0, total - gols)].map(({ id }) => id),
}))
