import { describe, expect, it } from 'vitest'
import {
  calcularTroca, filaGoleiros, posicoesEmQuadra, registrarAtrasado, reordenarFila, sortearTimes, trocarAtletas,
} from './quadra.js'

const semEmbaralhar = () => 0.999
const vitoriaAmarela = { azul: 1, amarelo: 2 }
const vitoriaAzul = { azul: 2, amarelo: 1 }
const empate = { azul: 2, amarelo: 2, aposProrrogacao: true }
const atleta = (id, posicao = 'linha') => ({ id, nome: `Atleta ${id}`, posicao })

function elenco(linhas, gols = 2) {
  return [
    ...Array.from({ length: gols }, (_, i) => atleta(`G${i + 1}`, 'goleiro')),
    ...Array.from({ length: linhas }, (_, i) => atleta(`L${i + 1}`)),
  ]
}

const sortear = (linhas, gols) => sortearTimes(elenco(linhas, gols), semEmbaralhar)
const ids = (atletas) => atletas.map(({ id }) => id)
const dupla = ({ times }) => [times.azul.gol.atleta.id, times.amarelo.gol.atleta.id].sort().join('+')

describe('sorteio', () => {
  it.each([[6, 3, 0], [7, 3, 1], [8, 4, 0], [10, 4, 2]])(
    'com %i de linha e dois goleiros, monta %i na linha por lado e fila de %i',
    (linhas, tamanho, fila) => {
      const quadra = sortear(linhas)
      expect(Object.values(quadra.times).map((time) => time.linha.length)).toEqual([tamanho, tamanho])
      expect(quadra.filaLinha).toHaveLength(fila)
      expect(dupla(quadra)).toBe('G1+G2')
    },
  )

  it('embaralha separadamente e mantém o nono presente na fila', () => {
    const quadra = sortearTimes(elenco(7), () => 0)
    expect(ids(quadra.times.azul.linha)).toEqual(['L2', 'L3', 'L4'])
    expect(quadra.times.azul.gol.atleta.id).toBe('G2')
    expect(ids(quadra.filaLinha)).toEqual(['L1'])
  })

  it('com oito presentes e um goleiro, improvisa sem trocar a posição cadastrada', () => {
    const quadra = sortear(7, 1)
    expect(quadra.times.amarelo.gol.atleta).toMatchObject({ id: 'L1', posicao: 'linha' })
    expect(quadra.times.amarelo.linha).toHaveLength(3)
  })

  it('com oito de linha, improvisa os dois goleiros', () => {
    expect(dupla(sortear(8, 0))).toBe('L1+L2')
  })

  it('com 10 presentes e 3 goleiros, completa o 5 × 5 com um goleiro na linha', () => {
    const quadra = sortear(7, 3)
    expect(quadra.times.amarelo.linha.at(-1)).toMatchObject({ id: 'G3', posicao: 'goleiro' })
    expect(filaGoleiros(quadra)).toEqual([])
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(dupla(proxima)).toBe('G2+G3')
    expect(ids(proxima.times.amarelo.linha)).toContain('G1')
  })

  it('exige ao menos oito presentes', () => {
    expect(() => sortear(5)).toThrow(RangeError)
  })
})

describe('troca de linha', () => {
  it('faz o nono atleta entrar no lado perdedor sem alterar o lado vencedor', () => {
    const quadra = sortear(7)
    const { proxima, ladoLinha } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(ladoLinha).toBe('azul')
    expect(ids(proxima.times.azul.linha)).toEqual(['L7', 'L2', 'L3'])
    expect(proxima.times.amarelo.linha).toEqual(quadra.times.amarelo.linha)
    expect(ids(proxima.filaLinha)).toEqual(['L1'])
  })

  it('troca toda a linha quando há quatro reservas', () => {
    const { proxima } = calcularTroca(sortear(12), vitoriaAmarela, semEmbaralhar)
    expect(ids(proxima.times.azul.linha)).toEqual(['L9', 'L10', 'L11', 'L12'])
    expect(ids(proxima.filaLinha)).toEqual(['L1', 'L2', 'L3', 'L4'])
  })

  it('na segunda vitória seguida, sorteia só duas saídas e mantém os dois goleiros', () => {
    const primeira = calcularTroca(sortear(10), vitoriaAmarela, semEmbaralhar).proxima
    const aleatorio = () => 0
    const { proxima, ladoLinha } = calcularTroca(primeira, vitoriaAmarela, aleatorio)
    expect(ladoLinha).toBe('amarelo')
    expect(ids(proxima.times.amarelo.linha)).toEqual(['L5', 'L1', 'L2', 'L8'])
    expect(ids(proxima.filaLinha)).toEqual(['L6', 'L7'])
    expect(dupla(proxima)).toBe('G1+G2')
  })

  it('mantém as escalações quando não há quem trocar na linha', () => {
    const quadra = sortear(6)
    const { proxima, ladoLinha } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(ladoLinha).toBeNull()
    expect(proxima.times.azul.linha).toEqual(quadra.times.azul.linha)
    expect(proxima.times.amarelo.linha).toEqual(quadra.times.amarelo.linha)
  })

  it('registra os atrasados durante o 4 × 4 e só completa o 5 × 5 na próxima partida', () => {
    let quadra = registrarAtrasado(sortear(6), atleta('L7'))
    expect(quadra.times.azul.linha).toHaveLength(3)
    expect(ids(quadra.filaLinha)).toEqual(['L7'])
    quadra = registrarAtrasado(quadra, atleta('L8'))
    expect(quadra.times.amarelo.linha).toHaveLength(3)
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(ids(proxima.times.azul.linha)).toEqual(['L1', 'L2', 'L3', 'L7'])
    expect(ids(proxima.times.amarelo.linha)).toEqual(['L4', 'L5', 'L6', 'L8'])
  })

  it('usa o primeiro reserva de linha na vaga do goleiro que completava o outro time', () => {
    const quadra = registrarAtrasado(sortear(7, 3), atleta('L8'))
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(ids(proxima.times.azul.linha)).toEqual(['L1', 'L2', 'L3', 'L4'])
    expect(ids(proxima.times.amarelo.linha)).toEqual(['L5', 'L6', 'L7', 'L8'])
    expect(proxima.filaLinha).toEqual([])
    expect(ids(filaGoleiros(proxima))).toEqual(['G1'])
  })

  it('ao completar o 5 × 5, sorteia saídas só entre quem jogou na linha', () => {
    const quadra = elenco(12, 0).slice(6).reduce(registrarAtrasado, sortear(6))
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(ids(proxima.times.azul.linha)).toEqual(['L9', 'L10', 'L11', 'L7'])
    expect(ids(proxima.times.amarelo.linha)).toEqual(['L4', 'L5', 'L6', 'L8'])
    expect(ids(proxima.filaLinha)).toEqual(['L12', 'L1', 'L2', 'L3'])
  })
})

describe('rodízio de goleiros e empates', () => {
  it.each([
    [3, ['G1+G2', 'G2+G3', 'G1+G3', 'G1+G2']],
    [4, ['G1+G2', 'G2+G3', 'G3+G4', 'G1+G4', 'G1+G2']],
  ])('respeita a ordem de jogo e descanso com %i goleiros', (gols, pares) => {
    let quadra = sortear(10, gols)
    const duplas = [dupla(quadra)]
    for (const placar of [vitoriaAmarela, vitoriaAzul, vitoriaAzul, vitoriaAmarela].slice(0, pares.length - 1)) {
      quadra = calcularTroca(quadra, placar, semEmbaralhar).proxima
      duplas.push(dupla(quadra))
    }
    expect(duplas).toEqual(pares)
  })

  it.each([[0, 'azul', 'G2+G3'], [0.999, 'amarelo', 'G1+G3']])(
    'na estreia empatada, o sorteio %f mantém o placar e seleciona o %s para a linha e o gol',
    (valor, lado, gols) => {
      const { proxima, placar, ladoLinha, criterio } = calcularTroca(sortear(10, 3), empate, () => valor)
      expect(placar).toMatchObject({ azul: 2, amarelo: 2 })
      expect(criterio).toBe('sorteio-primeira')
      expect(ladoLinha).toBe(lado)
      expect(proxima.times[lado].gol.atleta.id).toBe('G3')
      expect(dupla(proxima)).toBe(gols)
    },
  )

  it('depois da primeira, o empate retira a linha mais antiga e o goleiro segue seu rodízio', () => {
    const primeira = calcularTroca(sortear(10, 3), vitoriaAmarela, semEmbaralhar).proxima
    const { proxima, ladoLinha, criterio } = calcularTroca(primeira, empate, () => 0)
    expect(criterio).toBe('mais-tempo')
    expect(ladoLinha).toBe('amarelo')
    expect(proxima.times.amarelo.gol.atleta.id).toBe('G1')
    expect(dupla(proxima)).toBe('G1+G3')
  })

  it('sorteia se as duas linhas têm o mesmo tempo após a segunda partida empatada', () => {
    const primeira = calcularTroca(sortear(6), vitoriaAmarela, semEmbaralhar).proxima
    const comReserva = registrarAtrasado(primeira, atleta('L7'))
    expect(calcularTroca(comReserva, empate, () => 0).ladoLinha).toBe('azul')
    expect(calcularTroca(comReserva, empate, semEmbaralhar).ladoLinha).toBe('amarelo')
  })

  it('repõe um improvisado com o goleiro atrasado e conserva a presença do improvisado', () => {
    const quadra = registrarAtrasado(sortear(7, 1), atleta('G2', 'goleiro'))
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(dupla(proxima)).toBe('G1+G2')
    expect(ids(proxima.filaLinha)).toEqual(['L1'])
  })

  it.each([
    [vitoriaAmarela, 0.999, ['G3', 'G2'], 'G1'],
    [vitoriaAzul, 0.999, ['G1', 'G2'], 'G3'],
    [empate, 0, ['G3', 'G2'], 'G1'],
    [empate, 0.999, ['G1', 'G2'], 'G3'],
  ])('prioriza o gol improvisado na estreia com dois goleiros atrasados ($0)', (placar, sorteio, titulares, reserva) => {
    const quadra = elenco(0, 3).slice(1).reduce(registrarAtrasado, sortear(8, 1))
    const { proxima } = calcularTroca(quadra, placar, () => sorteio)
    expect([proxima.times.azul.gol.atleta.id, proxima.times.amarelo.gol.atleta.id]).toEqual(titulares)
    expect(ids(filaGoleiros(proxima))).toEqual([reserva])
  })

  it('a partir da segunda partida, preenche o gol improvisado sem tirar outro goleiro na mesma troca', () => {
    const { proxima: segunda } = calcularTroca(sortear(8, 1), vitoriaAzul, semEmbaralhar)
    const quadra = elenco(0, 3).slice(1).reduce(registrarAtrasado, segunda)
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(dupla(proxima)).toBe('G1+G2')
    expect(ids(filaGoleiros(proxima))).toEqual(['G3'])
  })

  it('o goleiro que entra acompanha a linha que sai, mesmo quando preenche um improviso', () => {
    const { proxima: segunda } = calcularTroca(sortear(10, 1), vitoriaAzul, semEmbaralhar)
    const quadra = elenco(0, 3).slice(1).reduce(registrarAtrasado, segunda)
    const { proxima, ladoLinha } = calcularTroca(quadra, vitoriaAzul, semEmbaralhar)
    expect(ladoLinha).toBe('azul')
    expect(proxima.times.azul.gol.atleta.id).toBe('G2')
    expect(proxima.times.amarelo.gol.atleta.id).toBe('G1')
    expect(ids(filaGoleiros(proxima))).toEqual(['G3'])
  })

  it('chama o nono atleta da fila quando outro goleiro deixa uma vaga na linha', () => {
    const quadra = sortear(5, 4)
    expect(ids(filaGoleiros(quadra))).toEqual(['G4'])
    const { proxima } = calcularTroca(quadra, vitoriaAmarela, semEmbaralhar)
    expect(dupla(proxima)).toBe('G2+G3')
    expect(ids(proxima.times.amarelo.linha)).toContain('G4')
    expect(ids(filaGoleiros(proxima))).toEqual(['G1'])
  })

  it('repõe os dois improvisados antes de completar o 5 × 5 quando chegam dois goleiros', () => {
    const goleiros = elenco(0, 2)
    const quadra = goleiros.reduce(registrarAtrasado, sortear(8, 0))
    const { azul, amarelo } = quadra.times
    expect([azul.linha.length, amarelo.linha.length]).toEqual([3, 3])
    expect(dupla(quadra)).toBe('L1+L2')
    expect(filaGoleiros(quadra)).toEqual(goleiros)

    const { proxima } = calcularTroca(quadra, { azul: 2, amarelo: 0 }, semEmbaralhar)
    expect(dupla(proxima)).toBe('G1+G2')
    expect(Object.values(proxima.times).map((time) => time.linha.length)).toEqual([4, 4])
    expect(posicoesEmQuadra(proxima).map(({ atleta }) => atleta).sort((a, b) => a.id.localeCompare(b.id)))
      .toEqual(elenco(8))
    expect(proxima.filaLinha).toEqual([])
    expect(filaGoleiros(proxima)).toEqual([])
  })

  it.each([3, 4])('repõe os dois improvisados em ordem de chegada com %i goleiros atrasados', (total) => {
    const goleiros = elenco(0, total).reverse()
    const [primeiro, segundo, terceiro, ...restantes] = goleiros
    const quadra = goleiros.reduce(registrarAtrasado, sortear(8, 0))
    const { proxima } = calcularTroca(quadra, vitoriaAzul, semEmbaralhar)
    expect(proxima.times.azul.gol.atleta).toEqual(primeiro)
    expect(proxima.times.amarelo.gol.atleta).toEqual(segundo)
    expect(filaGoleiros(proxima)).toEqual([terceiro, ...restantes])
    expect(proxima.filaLinha).toEqual([])
    const linha = [...proxima.times.azul.linha, ...proxima.times.amarelo.linha]
    expect(linha.sort((a, b) => a.id.localeCompare(b.id))).toEqual(elenco(8, 0))

    const { proxima: seguinte } = calcularTroca(proxima, vitoriaAzul, semEmbaralhar)
    expect(dupla(seguinte)).toBe(ids([segundo, terceiro]).sort().join('+'))
    expect(filaGoleiros(seguinte)).toEqual([...restantes, primeiro])
  })

  it('exige prorrogação concluída para simular uma troca por empate', () => {
    expect(() => calcularTroca(sortear(6), { azul: 1, amarelo: 1 })).toThrow(RangeError)
  })
})

describe('ajustes manuais', () => {
  it('ajusta a ordem da fila e troca o titular escolhido pelo reserva escolhido', () => {
    const original = sortear(10)
    const quadra = reordenarFila(original, 'linha', 1, -1)
    expect(ids(quadra.filaLinha)).toEqual(['L10', 'L9'])
    const ajustada = trocarAtletas(quadra, 'L2', 'L9')
    expect(ids(ajustada.times.azul.linha)).toEqual(['L1', 'L9', 'L3', 'L4'])
    expect(ids(ajustada.filaLinha)).toEqual(['L10', 'L2'])
    expect(ids(original.filaLinha)).toEqual(['L9', 'L10'])
  })

  it('permite trocar goleiros de lado mantendo a camisa de cada um', () => {
    const quadra = trocarAtletas(sortear(8), 'G1', 'G2')
    expect(quadra.times.azul.gol).toMatchObject({ atleta: { id: 'G2' }, camisa: 'verde' })
    expect(quadra.times.amarelo.gol).toMatchObject({ atleta: { id: 'G1' }, camisa: 'roxo' })
  })

  it('impede colocar um reserva de linha no lugar de um goleiro de ofício', () => {
    const quadra = sortear(10)
    expect(trocarAtletas(quadra, 'G1', 'L9')).toBe(quadra)
  })
})
