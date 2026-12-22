import { describe, expect, it } from 'vitest'
import {
  calcularTroca, candidatosTroca, filaGoleiros, lados, posicoesEmQuadra,
  registrarAtrasado, reordenarFila, sortearTimes, totalPresentes, trocarAtletas,
} from './quadra.js'

const semEmbaralhar = () => 0.999
const primeiroSorteio = () => 0
const azulVence = { azul: 2, amarelo: 1 }
const amareloVence = { azul: 1, amarelo: 2 }
const empate = { azul: 1, amarelo: 1, aposProrrogacao: true }
const resultados = [
  [azulVence, semEmbaralhar], [amareloVence, primeiroSorteio],
  [empate, primeiroSorteio], [empate, semEmbaralhar],
]

// Todo o intervalo de presenças da prévia, de 8 até o elenco completo.
const elenco = (prefixo, posicao, total) => Array.from({ length: total }, (_, i) => ({
  id: `${prefixo}${i + 1}`, nome: `Atleta ${prefixo}${i + 1}`, posicao,
}))
const jogadores = elenco('L', 'linha', 12)
const goleiros = elenco('G', 'goleiro', 4)
const totaisGoleiros = Array.from({ length: goleiros.length + 1 }, (_, gols) => gols)
const combinacoes = totaisGoleiros.flatMap((gols) =>
  jogadores.map((_, i) => [i + 1, gols]).filter(([linhas]) => linhas + gols >= 8),
)

const ids = (atletas) => atletas.map(({ id }) => id)
const compararId = (a, b) => a.id.localeCompare(b.id)
const ordenar = (atletas) => [...atletas].sort(compararId)
const presentesDe = (linhas, gols) => [...jogadores.slice(0, linhas), ...goleiros.slice(0, gols)]
const tamanhoDe = (presentes) => presentes.length >= 10 ? 4 : 3

function conferirQuadra(quadra, presentes, tamanho, conferirPosicoes = true) {
  const emQuadra = posicoesEmQuadra(quadra)
  const nasMetas = emQuadra.filter(({ funcao }) => funcao === 'gol').map(({ atleta }) => atleta)
  const naLinha = emQuadra.filter(({ funcao }) => funcao === 'linha').map(({ atleta }) => atleta)
  const reservas = [...quadra.filaLinha, ...filaGoleiros(quadra)]
  expect(ordenar([...nasMetas, ...naLinha, ...reservas])).toEqual(ordenar(presentes))
  expect(totalPresentes(quadra)).toBe(presentes.length)
  expect(lados.map((lado) => quadra.times[lado].linha.length)).toEqual([tamanho, tamanho])
  expect([...quadra.ordemGol].sort()).toEqual(ids(nasMetas).sort())
  expect(quadra.filaLinha.every(({ posicao }) => posicao === 'linha')).toBe(true)

  const naturais = presentes.filter(({ posicao }) => posicao === 'goleiro')
  const emUmaMeta = new Set(ids(nasMetas))
  expect(ordenar(quadra.esperaGol)).toEqual(ordenar(naturais.filter(({ id }) => !emUmaMeta.has(id))))

  if (conferirPosicoes) {
    const golsDeOficio = Math.min(2, naturais.length)
    const linhasDisponiveis = presentes.length - naturais.length - (2 - golsDeOficio)
    expect(nasMetas.filter(({ posicao }) => posicao === 'goleiro')).toHaveLength(golsDeOficio)
    expect(naLinha.filter(({ posicao }) => posicao === 'linha')).toHaveLength(Math.min(tamanho * 2, linhasDisponiveis))
  }
}

function conferirFila(anterior, seguinte) {
  const continuam = new Set(ids(seguinte))
  const permaneceram = ids(anterior).filter((id) => continuam.has(id))
  const sairam = anterior.length - permaneceram.length
  expect(permaneceram).toEqual(ids(anterior.slice(sairam)))
  expect(ids(seguinte.slice(0, permaneceram.length))).toEqual(permaneceram)
}

function conferirTroca(quadra, presentes, placar, aleatorio) {
  const troca = calcularTroca(quadra, placar, aleatorio)
  expect(troca.placar).toEqual(placar)
  expect(troca.proxima.numero).toBe(quadra.numero + 1)
  conferirQuadra(troca.proxima, presentes, tamanhoDe(presentes))
  conferirFila(quadra.filaLinha, troca.proxima.filaLinha)
  conferirFila(quadra.esperaGol, troca.proxima.esperaGol)
  if (presentes.length === 9) {
    const [reserva] = [...quadra.filaLinha, ...filaGoleiros(quadra)]
    expect(posicoesEmQuadra(troca.proxima).map(({ atleta }) => atleta.id)).toContain(reserva.id)
  }
  return troca.proxima
}

describe('combinações da quadra', () => {
  it.each(combinacoes)('sorteia %i de linha e %i goleiros com os dois extremos de embaralhamento', (linhas, gols) => {
    const presentes = presentesDe(linhas, gols)
    for (const aleatorio of [primeiroSorteio, semEmbaralhar]) {
      conferirQuadra(sortearTimes(presentes, aleatorio), presentes, tamanhoDe(presentes))
    }
  })

  it.each(combinacoes)('valida todas as chegadas com %i de linha e %i goleiros iniciais', (linhas, gols) => {
    const iniciais = presentesDe(linhas, gols)
    const primeira = sortearTimes(iniciais, semEmbaralhar)
    const segunda = conferirTroca(primeira, iniciais, amareloVence, semEmbaralhar)
    for (let totalLinha = linhas; totalLinha <= jogadores.length; totalLinha++) {
      for (let totalGols = gols; totalGols <= goleiros.length; totalGols++) {
        const prontos = presentesDe(totalLinha, totalGols)
        const chegamLinha = jogadores.slice(linhas, totalLinha)
        const chegamGol = goleiros.slice(gols, totalGols)
        for (const [partida, atrasados] of [[primeira, [...chegamGol, ...chegamLinha]], [segunda, [...chegamLinha, ...chegamGol]]]) {
          const presentes = [...iniciais]
          let quadra = partida
          for (const atleta of atrasados) {
            quadra = registrarAtrasado(quadra, atleta)
            presentes.push(atleta)
            conferirQuadra(quadra, presentes, tamanhoDe(iniciais), false)
          }
          expect(quadra.times).toEqual(partida.times)
          for (const [placar, aleatorio] of resultados) conferirTroca(quadra, prontos, placar, aleatorio)
        }
      }
    }
  })

  it.each(combinacoes)('simula 20 partidas com %i de linha e %i goleiros iniciais', (linhas, gols) => {
    const presentes = presentesDe(linhas, gols)
    const agenda = [goleiros.slice(gols, gols + 1), jogadores.slice(linhas, linhas + 1),
      [...jogadores.slice(linhas + 1), ...goleiros.slice(gols + 1)]]
    let quadra = sortearTimes(presentes, primeiroSorteio)
    for (let rodada = 0; rodada < 20; rodada++) {
      const atrasados = [1, 3, 6].includes(rodada) ? agenda.shift() : []
      const tamanho = quadra.times.azul.linha.length
      for (const atleta of atrasados) {
        quadra = registrarAtrasado(quadra, atleta)
        presentes.push(atleta)
        conferirQuadra(quadra, presentes, tamanho, false)
      }
      const [placar, aleatorio] = resultados[rodada % resultados.length]
      quadra = conferirTroca(quadra, presentes, placar, aleatorio)
    }
  })

  it.each(combinacoes)('preserva atletas em todos os ajustes manuais do sorteio de %i de linha e %i goleiros', (linhas, gols) => {
    const presentes = presentesDe(linhas, gols)
    const tamanho = tamanhoDe(presentes)
    const quadra = sortearTimes(presentes, primeiroSorteio)
    for (const { atleta } of posicoesEmQuadra(quadra)) {
      for (const { atleta: entra } of candidatosTroca(quadra, atleta.id)) {
        const ajustada = trocarAtletas(quadra, atleta.id, entra.id)
        expect(ajustada).not.toBe(quadra)
        conferirQuadra(ajustada, presentes, tamanho, false)
        conferirTroca(ajustada, presentes, azulVence, semEmbaralhar)
      }
    }
    for (const [posicao, chave] of [['linha', 'filaLinha'], ['goleiro', 'esperaGol']]) {
      if (quadra[chave].length < 2) continue
      const ajustada = reordenarFila(quadra, posicao, 0, 1)
      const [primeiro, segundo, ...resto] = quadra[chave]
      expect(ajustada[chave]).toEqual([segundo, primeiro, ...resto])
      expect(ajustada.times).toEqual(quadra.times)
      conferirQuadra(ajustada, presentes, tamanho)
      conferirTroca(ajustada, presentes, azulVence, semEmbaralhar)
    }
    conferirQuadra(quadra, presentes, tamanho)
  })
})

describe('rodízio contínuo com reservas suficientes', () => {
  it.each([
    [0, ['L1+L2']], [1, ['G1+L1']], [2, ['G1+G2']],
    [3, ['G1+G2', 'G1+G3', 'G2+G3']],
    [4, ['G1+G2', 'G1+G3', 'G3+G4', 'G2+G4']],
  ])('confere a ordem exata dos %i goleiros e das linhas por 20 partidas', (gols, duplas) => {
    const presentes = presentesDe(12, gols)
    let quadra = sortearTimes(presentes, semEmbaralhar)
    for (let rodada = 0; rodada < 20; rodada++) {
      expect(lados.map((lado) => quadra.times[lado].gol.atleta.id).sort().join('+'))
        .toBe(duplas[rodada % duplas.length])
      const troca = calcularTroca(quadra, azulVence, semEmbaralhar)
      const sai = rodada % 2 === 0 ? 'amarelo' : 'azul'
      const fica = rodada % 2 === 0 ? 'azul' : 'amarelo'
      expect(troca.ladoLinha).toBe(sai)
      expect(troca.proxima.times[fica].linha).toEqual(quadra.times[fica].linha)
      const reservas = new Set(ids(quadra.filaLinha))
      expect(troca.proxima.times[sai].linha.filter(({ id }) => reservas.has(id)))
        .toEqual(quadra.filaLinha.slice(0, 4))
      expect(troca.proxima.times[sai].seguidas).toBe(0)
      expect(troca.proxima.times[fica].seguidas).toBe(1)
      conferirQuadra(troca.proxima, presentes, 4)
      quadra = troca.proxima
    }
  })
})
