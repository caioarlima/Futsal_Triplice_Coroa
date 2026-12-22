import { useState } from 'react'
import azul from '../referencias/linha-azul.jpeg'
import amarelo from '../referencias/linha-amarela.jpeg'
import roxo from '../referencias/goleiro-roxo.jpeg'
import verde from '../referencias/goleiro-verde.jpeg'
import escudo from '../referencias/escudo.jpeg'
import {
  candidatosTroca, filaGoleiros, lados, posicoesEmQuadra, reordenarFila,
  trocarAtletas,
} from './quadra.js'

const camisas = { azul, amarelo, roxo, verde }
const alturasCamisas = { azul: 1267, amarelo: 1295, roxo: 1320, verde: 1301 }
const nomesDasCamisas = { azul: 'Azul', amarelo: 'Amarelo', roxo: 'Roxo', verde: 'Verde' }

export function Escudo({ decorativo = false }) {
  return <span className="escudo"><img src={escudo} width="610" height="1356" alt={decorativo ? '' : 'Escudo do FTC'} /></span>
}

export function Camisa({ cor }) {
  return <span className="camisa" aria-hidden="true"><img src={camisas[cor]} width="1600" height={alturasCamisas[cor]} alt="" /></span>
}

function LinhasDaQuadra() {
  return (
    <svg className="linhas-quadra" viewBox="0 0 340 400" preserveAspectRatio="none" aria-hidden="true">
      <path d="M13 11h314v378H13zM13 200h314M145 11V5h50v6m-50 378v6h50v-6M105 11a65 63 0 0 0 130 0M105 389a65 63 0 0 1 130 0" />
      <ellipse cx="170" cy="200" rx="33" ry="32" />
      <circle cx="170" cy="200" r="2" />
    </svg>
  )
}

function abreviarNome(nome, atletas) {
  const primeiro = nome.split(' ')[0]
  if (atletas.filter((atleta) => atleta.nome.split(' ')[0] === primeiro).length === 1) return primeiro
  return nome
}

export function QuadraDesenhada({ quadra }) {
  const atletas = posicoesEmQuadra(quadra).map(({ atleta }) => atleta)
  return (
    <figure className="mapa-escalacao" aria-label="Quadra ilustrativa">
      <div className="quadra">
        <LinhasDaQuadra />
        {lados.map((lado) => {
          const { gol, linha } = quadra.times[lado]
          return (
            <section className="meia-quadra" data-lado={lado} key={lado}>
              <h2>{nomesDasCamisas[lado]}</h2>
              <div className="atletas-quadra" aria-hidden="true">
                {[gol.atleta, ...linha].map((atleta, i) => {
                  const goleiro = i === 0
                  const funcao = goleiro && atleta.posicao === 'linha' ? 'Gol improvisado'
                    : !goleiro && atleta.posicao === 'goleiro' ? 'Goleiro na linha' : ''
                  const homonimos = atletas.filter((outro) => outro.nome === atleta.nome)
                  const nome = abreviarNome(atleta.nome, atletas)
                  return (
                    <div className="atleta-quadra" key={atleta.id}>
                      <Camisa cor={goleiro ? gol.camisa : lado} />
                      <span className="nome-quadra" title={atleta.nome}>
                        {nome}{homonimos.length > 1 && ` (${homonimos.findIndex(({ id }) => id === atleta.id) + 1})`}
                      </span>
                      {funcao && <span className="funcao-quadra">{funcao}</span>}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
      <figcaption>Posições ilustrativas. Consulte os nomes completos abaixo.</figcaption>
    </figure>
  )
}

function Time({ lado, time }) {
  const nome = nomesDasCamisas[lado]
  const { gol, linha } = time
  return (
    <section className="painel time" data-lado={lado} aria-label={`Time ${nome}`}>
      <header className="time-header">
        <Camisa cor={lado} />
        <h2>{nome}</h2>
      </header>
      <ul className="escalacao" aria-label={`Escalação do ${nome}`}>
        <li>
          <Camisa cor={gol.camisa} />
          <div>
            <strong>{gol.atleta.nome}</strong>
            <small>{gol.atleta.posicao === 'linha' ? 'Gol improvisado' : 'Goleiro'} / {nomesDasCamisas[gol.camisa]}</small>
          </div>
        </li>
        {linha.map((atleta) => (
          <li key={atleta.id}>
            <div>
              <strong>{atleta.nome}</strong>
              {atleta.posicao === 'goleiro' && <small>Goleiro na linha</small>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Escalacoes({ quadra, titulo = 'Escalações' }) {
  const tamanho = quadra.times.azul.linha.length + 1
  return (
    <section aria-label={titulo}>
      <div className="secao-titulo"><h2>{titulo}</h2><span className="formato">{tamanho} × {tamanho}</span></div>
      <div className="times">
        {lados.map((lado) => <Time key={lado} lado={lado} time={quadra.times[lado]} />)}
      </div>
    </section>
  )
}

function ListaFila({ atletas, rotulo, mover, naLinha }) {
  if (!atletas.length) return <p className="instrucao">Fila vazia.</p>
  return (
    <ol className="fila-lista" aria-label={rotulo}>
      {atletas.map((atleta, indice) => (
        <li key={atleta.id}>
          <div className={mover ? 'fila-acoes' : undefined}>
            <span>{atleta.nome}{naLinha?.has(atleta.id) && ' (na linha)'}</span>
            {mover && atletas.length > 1 && (
              <div>
                <button className="button" aria-label={`Subir ${atleta.nome} na fila`} disabled={indice === 0} onClick={() => mover(indice, -1)}>↑</button>
                <button className="button" aria-label={`Descer ${atleta.nome} na fila`} disabled={indice === atletas.length - 1} onClick={() => mover(indice, 1)}>↓</button>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Fila({ quadra, onChange, recolhida = false }) {
  const [aviso, setAviso] = useState('')
  const goleirosReserva = filaGoleiros(quadra)
  const goleirosDoRodizio = quadra.esperaGol
  const naLinha = new Set(posicoesEmQuadra(quadra).filter(({ funcao }) => funcao === 'linha').map(({ atleta }) => atleta.id))

  function mover(funcao, indice, direcao) {
    onChange(reordenarFila(quadra, funcao, indice, direcao))
    setAviso('Ordem da fila ajustada.')
  }

  return (
    <section className="fila" aria-label="Fila de espera">
      {!recolhida && (
        <header className="fila-titulo">
          <h2>Fila de espera</h2>
          <span>{quadra.filaLinha.length + goleirosReserva.length} na espera</span>
        </header>
      )}
      <div className="fila-bloco">
        <h3>Linha</h3>
        <ListaFila atletas={quadra.filaLinha} rotulo="Fila de linha" mover={onChange && ((...args) => mover('linha', ...args))} />
      </div>
      <div className="fila-bloco">
        <h3>Goleiros</h3>
        <ListaFila atletas={goleirosReserva} rotulo="Fila de goleiros" />
      </div>
      {onChange && goleirosDoRodizio.length > 1 && (
        <details className="detalhes">
          <summary>Ordem do rodízio de goleiros</summary>
          <ListaFila atletas={goleirosDoRodizio} rotulo="Ordem do rodízio de goleiros" naLinha={naLinha} mover={(...args) => mover('goleiro', ...args)} />
        </details>
      )}
      {aviso && <p className="feedback" role="status">{aviso}</p>}
    </section>
  )
}

export function Ajuste({ quadra, onChange }) {
  const [sai, setSai] = useState('')
  const [entra, setEntra] = useState('')
  const [aviso, setAviso] = useState('')
  const emQuadra = posicoesEmQuadra(quadra)
  const candidatos = candidatosTroca(quadra, sai)

  function ajustar(evento) {
    evento.preventDefault()
    const ajustada = trocarAtletas(quadra, sai, entra)
    if (ajustada === quadra) return
    onChange(ajustada)
    setAviso('Escalação ajustada.')
    setSai('')
    setEntra('')
  }

  return (
    <details className="painel detalhes">
      <summary>Ajustar escalação</summary>
      <form onSubmit={ajustar}>
        <div className="campos duplos">
          <label className="campo">
            Selecionar quem sai
            <select name="sai" value={sai} onChange={(e) => { setSai(e.target.value); setEntra(''); setAviso('') }}>
              <option value="">Atleta em quadra</option>
              {emQuadra.map(({ atleta, lado, funcao }) => (
                <option key={atleta.id} value={atleta.id}>{atleta.nome} ({nomesDasCamisas[lado]}, {funcao})</option>
              ))}
            </select>
          </label>
          <label className="campo">
            Selecionar quem entra
            <select name="entra" value={entra} onChange={(e) => setEntra(e.target.value)} disabled={!candidatos.length}>
              <option value="">{sai && !candidatos.length ? 'Sem troca disponível' : 'Escolher atleta'}</option>
              {candidatos.map(({ atleta, lado }) => (
                <option key={atleta.id} value={atleta.id}>{atleta.nome} ({lado ? nomesDasCamisas[lado] : 'reserva'})</option>
              ))}
            </select>
          </label>
        </div>
        <button className="button full" disabled={!sai || !entra}>Aplicar ajuste</button>
        {aviso && <p className="feedback" role="status">{aviso}</p>}
      </form>
    </details>
  )
}

function descreverMovimento(posicao, anterior) {
  const { lado, funcao } = posicao
  const time = nomesDasCamisas[lado]
  if (anterior && (anterior.lado !== lado || anterior.funcao !== funcao)) {
    return `${anterior.funcao} do ${nomesDasCamisas[anterior.lado]} → ${funcao} do ${time}`
  }
  return `${time} / ${funcao}`
}

function ListaMovimentos({ posicoes, antesPorId }) {
  if (!posicoes.length) return <p className="instrucao">Nenhum atleta.</p>
  return (
    <ul>{posicoes.map((posicao) => (
      <li key={posicao.atleta.id}>
        <strong>{posicao.atleta.nome}</strong>
        <small>{descreverMovimento(posicao, antesPorId.get(posicao.atleta.id))}</small>
      </li>
    ))}</ul>
  )
}

export function Movimentos({ atual, proxima }) {
  const antes = posicoesEmQuadra(atual)
  const depois = posicoesEmQuadra(proxima)
  const antesPorId = new Map(antes.map((p) => [p.atleta.id, p]))
  const idsDepois = new Set(depois.map(({ atleta }) => atleta.id))
  const entram = depois.filter(({ atleta }) => !antesPorId.has(atleta.id))
  const saem = antes.filter(({ atleta }) => !idsDepois.has(atleta.id))
  const ficam = depois.filter(({ atleta }) => antesPorId.has(atleta.id))
  const mudaram = ficam.some(({ atleta, lado, funcao }) => {
    const anterior = antesPorId.get(atleta.id)
    return anterior.lado !== lado || anterior.funcao !== funcao
  })
  const semTrocas = !entram.length && !saem.length && !mudaram
  return (
    <>
      <div className="movimentos">
        <section className="movimento entradas" aria-label="Entram">
          <h2><span className="seta" aria-hidden="true" />Entram</h2>
          <ListaMovimentos posicoes={entram} antesPorId={antesPorId} />
        </section>
        <section className="movimento saidas" aria-label="Saem">
          <h2><span className="seta" aria-hidden="true" />Saem</h2>
          <ListaMovimentos posicoes={saem} antesPorId={antesPorId} />
        </section>
      </div>
      {semTrocas && (
        <p className="instrucao sem-trocas">
          {atual.filaLinha.length || atual.esperaGol.length
            ? 'A escalação final mantém todos nas mesmas funções e nos mesmos times.'
            : 'Os dois times permanecem iguais porque não há reservas para revezar.'}
        </p>
      )}
      <details className="detalhes permanecem">
        <summary>Permanecem em quadra ({ficam.length})</summary>
        <section className="movimento" aria-label="Ficam">
          <ListaMovimentos posicoes={ficam} antesPorId={antesPorId} />
        </section>
      </details>
    </>
  )
}
