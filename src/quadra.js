export const lados = ['azul', 'amarelo']
const porId = (id) => (atleta) => atleta.id === id
const tamanhoLinhaPara = (total) => total >= 10 ? 4 : 3

function embaralhar(lista, aleatorio) {
  const resultado = [...lista]
  for (let i = resultado.length - 1; i > 0; i--) {
    const sorteado = Math.floor(aleatorio() * (i + 1))
    const atleta = resultado[i]
    resultado[i] = resultado[sorteado]
    resultado[sorteado] = atleta
  }
  return resultado
}

export function sortearTimes(presentes, aleatorio = Math.random) {
  if (presentes.length < 8) throw new RangeError('Marque pelo menos 8 atletas para sortear.')
  const tamanhoLinha = tamanhoLinhaPara(presentes.length)
  const linha = embaralhar(presentes.filter(({ posicao }) => posicao === 'linha'), aleatorio)
  const goleiros = embaralhar(presentes.filter(({ posicao }) => posicao === 'goleiro'), aleatorio)
  const noGol = goleiros.slice(0, 2)
  noGol.push(...linha.splice(0, 2 - noGol.length))
  const esperaGol = goleiros.slice(2)

  // Goleiros que completam a linha seguem na ordem do rodízio do gol.
  const faltamNaLinha = Math.max(0, tamanhoLinha * 2 - linha.length)
  linha.push(...esperaGol.slice(0, faltamNaLinha))

  return {
    numero: 1,
    times: {
      azul: { gol: { atleta: noGol[0], camisa: 'roxo' }, linha: linha.slice(0, tamanhoLinha), seguidas: 0 },
      amarelo: { gol: { atleta: noGol[1], camisa: 'verde' }, linha: linha.slice(tamanhoLinha, tamanhoLinha * 2), seguidas: 0 },
    },
    filaLinha: linha.slice(tamanhoLinha * 2),
    esperaGol,
    ordemGol: noGol.map(({ id }) => id),
  }
}

export function posicoesEmQuadra({ times }) {
  return lados.flatMap((lado) => [
    { atleta: times[lado].gol.atleta, lado, funcao: 'gol' },
    ...times[lado].linha.map((atleta, indice) => ({ atleta, lado, indice, funcao: 'linha' })),
  ])
}

export function filaGoleiros({ times, esperaGol }) {
  const idsNaLinha = new Set(lados.flatMap((lado) => times[lado].linha.map(({ id }) => id)))
  return esperaGol.filter(({ id }) => !idsNaLinha.has(id))
}

export function totalPresentes(quadra) {
  return posicoesEmQuadra(quadra).length + quadra.filaLinha.length + filaGoleiros(quadra).length
}

export function registrarAtrasado(quadra, atleta) {
  const presentes = [...posicoesEmQuadra(quadra).map((p) => p.atleta), ...quadra.filaLinha, ...quadra.esperaGol]
  if (presentes.some(porId(atleta.id))) return quadra
  const fila = atleta.posicao === 'goleiro' ? 'esperaGol' : 'filaLinha'
  return { ...quadra, [fila]: [...quadra[fila], atleta] }
}

function decidirLado({ numero, times }, placar, aleatorio) {
  const empate = placar.azul === placar.amarelo
  const perdedor = placar.azul < placar.amarelo ? 'azul' : 'amarelo'
  const diferenca = times.azul.seguidas - times.amarelo.seguidas
  const maisTempo = diferenca > 0 ? 'azul' : 'amarelo'

  if (numero === 1) {
    if (empate) return { lado: lados[Math.floor(aleatorio() * 2)], criterio: 'sorteio-primeira' }
    return { lado: perdedor, criterio: 'derrota' }
  }
  if (empate && !diferenca) {
    return { lado: lados[Math.floor(aleatorio() * 2)], criterio: 'sorteio-mesmo-tempo' }
  }
  if (empate) return { lado: maisTempo, criterio: 'mais-tempo' }
  if (diferenca) return { lado: maisTempo, criterio: 'duas-seguidas' }
  return { lado: perdedor, criterio: 'derrota' }
}

// Quando o novo goleiro estava na linha, a vaga precisa ser preenchida na mesma troca.
function ocuparGol(quadra, lado, atleta, reservaParaLinha) {
  const time = quadra.times[lado]
  const saiu = time.gol.atleta
  const naLinha = posicoesEmQuadra(quadra).find((p) => p.funcao === 'linha' && p.atleta.id === atleta.id)

  if (naLinha) {
    quadra.times[naLinha.lado].linha[naLinha.indice] = reservaParaLinha ?? saiu
  } else if (saiu.posicao === 'linha') {
    const reserva = quadra.filaLinha.findIndex(porId(atleta.id))
    if (reserva === -1) quadra.filaLinha.push(saiu)
    else quadra.filaLinha[reserva] = saiu
  }

  quadra.esperaGol = quadra.esperaGol.filter(({ id }) => id !== atleta.id)
  if (saiu.posicao === 'goleiro') quadra.esperaGol.push(saiu)
  quadra.ordemGol = [...quadra.ordemGol.filter((id) => id !== saiu.id), atleta.id]
  time.gol = { ...time.gol, atleta }
}

function ocuparGolPelaFila(quadra, lado) {
  const saiu = quadra.times[lado].gol.atleta
  // Se abrir uma vaga na linha, prioriza quem esperava fora da quadra a quem saiu da meta.
  // Um jogador de linha que estiver disponível ocupa essa vaga na etapa de ajuste da linha.
  const reservaParaLinha = saiu.posicao === 'goleiro' ? filaGoleiros(quadra)[0] : undefined
  ocuparGol(quadra, lado, quadra.esperaGol[0], reservaParaLinha)
}

function rodarGoleiros(quadra, ladoDaPrimeiraSaida) {
  if (!quadra.esperaGol.length) return null

  const { times, ordemGol, numero } = quadra
  const improvisados = lados.filter((lado) => times[lado].gol.atleta.posicao === 'linha')
  if (improvisados.length) {
    const repostos = improvisados.slice(0, quadra.esperaGol.length)
    for (const lado of repostos) ocuparGolPelaFila(quadra, lado)
    // Na estreia, ainda vale a saída do titular de ofício se sobrou quem o substitua.
    if (numero === 1 && !improvisados.includes(ladoDaPrimeiraSaida) && quadra.esperaGol.length) {
      ocuparGolPelaFila(quadra, ladoDaPrimeiraSaida)
      return null
    }
    return repostos.length === 1 ? repostos[0] : null
  }

  const ladoMaisAntigo = lados.find((lado) => times[lado].gol.atleta.id === ordemGol[0])
  const ladoSaiu = numero === 1 ? ladoDaPrimeiraSaida : ladoMaisAntigo
  ocuparGolPelaFila(quadra, ladoSaiu)
  return ladoSaiu
}

function completarCincoPorTime(quadra) {
  const linhaDesejada = tamanhoLinhaPara(totalPresentes(quadra))
  if (quadra.times.azul.linha.length === linhaDesejada) return false
  const reservas = quadra.filaLinha.splice(0, 2)
  reservas.push(...filaGoleiros(quadra).slice(0, 2 - reservas.length))
  lados.forEach((lado, indice) => quadra.times[lado].linha.push(reservas[indice]))
  return true
}

function devolverGoleirosDaLinha(quadra) {
  if (!quadra.filaLinha.length || !quadra.esperaGol.length) return false
  const naLinha = posicoesEmQuadra(quadra).filter(({ funcao }) => funcao === 'linha')
  const posicoes = new Map(naLinha.map((posicao) => [posicao.atleta.id, posicao]))
  // Quem acabou de sair da meta está no fim da espera e ganha o descanso primeiro.
  const vagas = quadra.esperaGol.map(({ id }) => posicoes.get(id)).filter(Boolean).reverse()
  const jogadores = quadra.filaLinha.splice(0, vagas.length)
  jogadores.forEach((atleta, i) => {
    const { lado, indice } = vagas[i]
    quadra.times[lado].linha[indice] = atleta
  })
  return jogadores.length > 0
}

function rodarLinha(quadra, lado, anterior, aleatorio) {
  const time = quadra.times[lado]
  // Quem entra para completar a linha nesta troca ainda não jogou por este time.
  const titularesAntes = new Set(anterior.times[lado].linha.map(({ id }) => id))
  const elegiveis = time.linha.filter(({ id }) => titularesAntes.has(id))
  const reservasAntes = new Set(anterior.filaLinha.map(({ id }) => id))
  const reservas = quadra.filaLinha.filter((atleta) => reservasAntes.has(atleta.id))
    .slice(0, elegiveis.length)
  if (!reservas.length) return false

  const saem = reservas.length === elegiveis.length
    ? elegiveis : embaralhar(elegiveis, aleatorio).slice(0, reservas.length)
  const idsSaem = new Set(saem.map(({ id }) => id))
  const idsEntram = new Set(reservas.map(({ id }) => id))
  time.linha = time.linha.map((atleta) => idsSaem.has(atleta.id) ? reservas.shift() : atleta)
  // O goleiro que estava na linha já está na espera do gol e não entra em duas filas.
  quadra.filaLinha = [
    ...quadra.filaLinha.filter(({ id }) => !idsEntram.has(id)),
    ...saem.filter(({ posicao }) => posicao === 'linha'),
  ]
  return true
}

export function calcularTroca(quadra, placar, aleatorio = Math.random) {
  const golsValidos = [placar.azul, placar.amarelo].every((gols) => Number.isSafeInteger(gols) && gols >= 0)
  if (!golsValidos || (placar.azul === placar.amarelo && !placar.aposProrrogacao)) {
    throw new RangeError('Informe um placar final. Em caso de empate, confirme a prorrogação.')
  }

  const proxima = structuredClone(quadra)
  const { lado, criterio } = decidirLado(quadra, placar, aleatorio)
  const saiuGolDe = rodarGoleiros(proxima, lado)
  const completouCinco = completarCincoPorTime(proxima)
  const ajustouLinha = devolverGoleirosDaLinha(proxima)
  const ladoLinha = rodarLinha(proxima, lado, quadra, aleatorio) ? lado : null

  if (saiuGolDe && ladoLinha && saiuGolDe !== ladoLinha) {
    const { azul, amarelo } = proxima.times
    const golAzul = azul.gol
    azul.gol = amarelo.gol
    amarelo.gol = golAzul
  }
  for (const cor of lados) {
    proxima.times[cor].seguidas = cor === ladoLinha ? 0 : proxima.times[cor].seguidas + 1
  }
  proxima.numero++
  return { proxima, placar: { ...placar }, ladoLinha, criterio, ladoSorteado: lado, completouCinco, ajustouLinha }
}

export function reordenarFila(quadra, funcao, indice, direcao) {
  const chave = funcao === 'goleiro' ? 'esperaGol' : 'filaLinha'
  const fila = [...quadra[chave]]
  const destino = indice + direcao
  if (!fila[indice] || !fila[destino]) return quadra
  const atleta = fila[indice]
  fila[indice] = fila[destino]
  fila[destino] = atleta
  return { ...quadra, [chave]: fila }
}

export function candidatosTroca(quadra, idSai) {
  const emQuadra = posicoesEmQuadra(quadra)
  const sai = emQuadra.find(({ atleta }) => atleta.id === idSai)
  if (!sai) return []
  const osOutros = emQuadra.filter(({ atleta }) => atleta.id !== idSai)
  const naFila = (atletas) => atletas.map((atleta) => ({ atleta }))

  if (sai.funcao === 'gol') {
    const outrosGols = osOutros.filter(({ funcao }) => funcao === 'gol')
    const espera = quadra.esperaGol.map((atleta) => osOutros.find((p) => p.atleta.id === atleta.id) ?? { atleta })
    if (sai.atleta.posicao === 'goleiro') return [...outrosGols, ...espera]
    const improvisos = osOutros.filter(({ funcao, atleta }) => funcao === 'linha' && atleta.posicao === 'linha')
    return [...outrosGols, ...espera, ...improvisos, ...naFila(quadra.filaLinha)]
  }

  const doOutroTime = osOutros.filter(({ funcao, lado }) => funcao === 'linha' && lado !== sai.lado)
  const reservas = sai.atleta.posicao === 'goleiro' ? [...quadra.filaLinha, ...filaGoleiros(quadra)] : quadra.filaLinha
  return [...doOutroTime, ...naFila(reservas)]
}

export function trocarAtletas(quadra, idSai, idEntra) {
  const entra = candidatosTroca(quadra, idSai).find(({ atleta }) => atleta.id === idEntra)
  if (!entra) return quadra
  const sai = posicoesEmQuadra(quadra).find(({ atleta }) => atleta.id === idSai)
  const ajustada = structuredClone(quadra)
  const time = ajustada.times[sai.lado]

  if (sai.funcao === 'gol') {
    if (entra.funcao === 'gol') {
      const outro = ajustada.times[entra.lado]
      const golTitular = time.gol
      time.gol = outro.gol
      outro.gol = golTitular
    } else {
      ocuparGol(ajustada, sai.lado, entra.atleta)
    }
    return ajustada
  }

  time.linha[sai.indice] = entra.atleta
  if (entra.funcao === 'linha') {
    ajustada.times[entra.lado].linha[entra.indice] = sai.atleta
  } else {
    const indice = ajustada.filaLinha.findIndex(porId(idEntra))
    if (indice !== -1) {
      ajustada.filaLinha.splice(indice, 1, ...(sai.atleta.posicao === 'linha' ? [sai.atleta] : []))
    }
  }
  return ajustada
}
