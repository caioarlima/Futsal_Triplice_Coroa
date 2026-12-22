import { useEffect, useRef, useState } from 'react'
import { atletasDeTeste, cenarios } from './dadosDeTeste.js'
import { Ajuste, Camisa, Escalacoes, Escudo, Fila, Movimentos, QuadraDesenhada } from './Escalacoes.jsx'
import { calcularTroca, registrarAtrasado, sortearTimes, totalPresentes } from './quadra.js'

const etapas = ['Presença', 'Sorteio', 'Troca']
const nomesTimes = { azul: 'Azul', amarelo: 'Amarelo' }
const placarVazio = { azul: '', amarelo: '', aposProrrogacao: false }

function Presenca({ presentes, marcados, onChange, tituloRef }) {
  const goleiros = marcados.filter(({ posicao }) => posicao === 'goleiro').length
  const grupos = [['goleiro', 'Goleiros'], ['linha', 'Jogadores de linha']]

  function marcar(id, presente) {
    onChange(presente ? [...presentes, id] : presentes.filter((atleta) => atleta !== id))
  }

  return (
    <div className="presenca">
      <header className="faixa-clube faixa-presenca">
        <div>
          <p className="faixa-label">Prévia da quadra</p>
          <h1 ref={tituloRef} tabIndex={-1}>Lista de presença</h1>
          <p className="faixa-label faixa-simulacao"><span className="tres-faixas" aria-hidden="true" /> Simulação</p>
        </div>
        <Escudo decorativo />
      </header>
      <dl className="contagem" aria-label="Contagem de presenças" aria-live="polite">
        <div><dt>Presentes</dt><dd>{String(marcados.length).padStart(2, '0')}</dd></div>
        <div><dt>Goleiros</dt><dd>{String(goleiros).padStart(2, '0')}</dd></div>
        <div><dt>Linha</dt><dd>{String(marcados.length - goleiros).padStart(2, '0')}</dd></div>
      </dl>
      <div className="presenca-conteudo">
        <details className="detalhes cenarios-detalhes">
          <summary>Cenários de teste</summary>
          <div className="cenarios">
            {cenarios.map(({ total, gols, presentes: ids }) => (
              <button
                key={total}
                type="button"
                className="button cenario"
                aria-pressed={ids.length === presentes.length && ids.every((id) => presentes.includes(id))}
                onClick={() => onChange(ids)}
              >
                <span>{total} atletas</span><small>{gols} goleiros</small>
              </button>
            ))}
          </div>
        </details>
        <section className="presencas" aria-label="Atletas fictícios">
          {grupos.map(([posicao, titulo]) => {
            const atletas = atletasDeTeste.filter((atleta) => atleta.posicao === posicao)
            const selecionados = posicao === 'goleiro' ? goleiros : marcados.length - goleiros
            return (
              <section className="grupo-presenca" key={posicao} aria-label={titulo}>
                <header><h2>{titulo}</h2><span>{selecionados} de {atletas.length}</span></header>
                <ul>
                  {atletas.map(({ id, nome }) => (
                    <li key={id}>
                      <label className="marcacao atleta-presenca">
                        <span className="iniciais" aria-hidden="true">{nome.split(' ').filter((parte, i, partes) => i === 0 || i === partes.length - 1).map((parte) => parte[0]).join('')}</span>
                        <span>{nome}</span>
                        <input type="checkbox" name={id} checked={presentes.includes(id)} onChange={(e) => marcar(id, e.target.checked)} />
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </section>
      </div>
    </div>
  )
}

function Sorteio({ quadra, onChange, onRefazer, onVoltar, tituloRef }) {
  const tamanho = quadra.times.azul.linha.length + 1
  return (
    <div className="fluxo sorteio">
      <div className="quadra-principal">
        <div className="titulo-com-formato">
          <h1 ref={tituloRef} tabIndex={-1}>Escalações</h1><span className="formato">{tamanho} × {tamanho}</span>
        </div>
        <QuadraDesenhada quadra={quadra} />
        <details className="detalhes">
          <summary>Escalações completas</summary>
          <Escalacoes quadra={quadra} titulo="Escalações completas" />
        </details>
      </div>
      <aside className="quadra-lateral" aria-label="Fila e ações do sorteio">
        <Fila quadra={quadra} onChange={onChange} />
        <Ajuste quadra={quadra} onChange={onChange} />
        <div className="actions">
          <button className="button" onClick={onVoltar}>Voltar</button>
          <button className="button" onClick={onRefazer}>Sortear de novo</button>
        </div>
      </aside>
    </div>
  )
}

function Atrasados({ ausentes, onRegistrar }) {
  const [selecionado, setSelecionado] = useState('')
  const [aviso, setAviso] = useState('')

  function registrar(evento) {
    evento.preventDefault()
    const atleta = ausentes.find(({ id }) => id === selecionado)
    if (!atleta) return
    onRegistrar(atleta)
    setAviso(`${atleta.nome} entrou na fila.`)
    setSelecionado('')
  }

  return (
    <details className="painel detalhes">
      <summary>Registrar atrasado</summary>
      {ausentes.length ? (
        <form onSubmit={registrar}>
          <label className="campo">
            Atleta que chegou
            <select name="atrasado" value={selecionado} onChange={(e) => setSelecionado(e.target.value)}>
              <option value="">Escolher atleta</option>
              {ausentes.map(({ id, nome, posicao }) => (
                <option key={id} value={id}>{nome} ({posicao})</option>
              ))}
            </select>
          </label>
          <p className="instrucao">A presença conta na hora. A escalação muda na troca.</p>
          <div className="actions"><button className="button" disabled={!selecionado}>Marcar presença</button></div>
        </form>
      ) : <p className="instrucao">Todos os atletas de teste já estão presentes.</p>}
      {aviso && <p className="feedback" role="status">{aviso}</p>}
    </details>
  )
}

function Placar({ valores, onChange }) {
  return (
    <div className="placar">
      {Object.entries(nomesTimes).map(([cor, time], indice) => (
        <PlacarTime key={cor} cor={cor} time={time} valor={valores[cor]} onChange={onChange} separador={indice === 1} />
      ))}
    </div>
  )
}

function PlacarTime({ cor, time, valor, onChange, separador }) {
  return (
    <>
      {separador && <span className="placar-separador" aria-hidden="true">×</span>}
      <label className={`campo placar-${cor}`}>
        <Camisa cor={cor} />
        {time}
        <input aria-label={`Gols do ${time}`} name={cor} type="number" inputMode="numeric" autoComplete="off" min="0" step="1" value={valor} onChange={(e) => onChange(cor, e.target.value)} required />
      </label>
    </>
  )
}

function ResultadoTeste({ placar, setPlacar, onCalcular }) {
  const valido = [placar.azul, placar.amarelo].every((valor) => valor !== '' && Number.isSafeInteger(Number(valor)) && Number(valor) >= 0)
  const empatado = valido && Number(placar.azul) === Number(placar.amarelo)

  function enviar(evento) {
    evento.preventDefault()
    if (!valido || (empatado && !placar.aposProrrogacao)) return
    onCalcular({ azul: Number(placar.azul), amarelo: Number(placar.amarelo), aposProrrogacao: empatado })
  }

  return (
    <form className="resultado-teste" onSubmit={enviar} aria-label="Resultado de teste">
      <h2>Resultado de teste</h2>
      <Placar valores={placar} onChange={(cor, valor) => setPlacar({ ...placar, [cor]: valor, aposProrrogacao: false })} />
      {empatado && (
        <label className="marcacao marcacao-empate">
          <input type="checkbox" name="aposProrrogacao" checked={placar.aposProrrogacao} onChange={(e) => setPlacar({ ...placar, aposProrrogacao: e.target.checked })} />
          Empate após a prorrogação
        </label>
      )}
      <button className="button primary full" disabled={!valido || (empatado && !placar.aposProrrogacao)}>Calcular troca</button>
    </form>
  )
}

function explicarTroca(troca) {
  const { criterio, ladoLinha, ladoSorteado } = troca
  const time = nomesTimes[ladoLinha]
  const semRodizio = troca.completouCinco ? 'A próxima partida terá cinco de cada lado.'
    : troca.ajustouLinha ? 'Jogadores de linha assumem as vagas que os goleiros completavam.'
      : 'Sem reservas de linha para revezar os times.'
  if (criterio === 'sorteio-primeira') {
    const sorteio = `O ${nomesTimes[ladoSorteado]} foi sorteado para a saída no empate da estreia.`
    return time ? sorteio : `${sorteio} ${semRodizio}`
  }
  if (!time) return semRodizio
  if (criterio === 'sorteio-mesmo-tempo') return `O ${time} foi sorteado porque os dois lados têm o mesmo tempo em quadra.`
  if (criterio === 'mais-tempo') return `O ${time} cede jogadores da linha pelo tempo em quadra.`
  if (criterio === 'duas-seguidas') return `A linha do ${time} já completou duas partidas seguidas.`
  return `O ${time} cede jogadores da linha pelo resultado da partida.`
}

function Troca({ quadra, troca, onAjustar, onEditar, tituloRef }) {
  const { placar, proxima } = troca
  const digitos = Math.max(String(placar.azul).length, String(placar.amarelo).length)
  const tamanhoPlacar = digitos > 2 ? ' placar-longo' : digitos === 2 ? ' placar-duplo' : ''
  const resumo = placar.aposProrrogacao
    ? 'Empate após a prorrogação'
    : `Vitória do ${placar.azul > placar.amarelo ? 'Azul' : 'Amarelo'}`

  return (
    <div className="troca">
      <section className="faixa-clube resultado-troca" aria-label={`Resultado da partida ${quadra.numero}`}>
        <p className="faixa-label">Fim da partida {String(quadra.numero).padStart(2, '0')}</p>
        <div className="placar-final">
          <div className="placar-uniforme"><Camisa cor="azul" /><span>Azul</span></div>
          <div className={`placar-digitos${tamanhoPlacar}`}>
            <strong>{placar.azul}</strong><span>×</span><strong>{placar.amarelo}</strong>
          </div>
          <div className="placar-uniforme"><Camisa cor="amarelo" /><span>Amarelo</span></div>
        </div>
        <p className="resultado-resumo">{resumo}</p>
      </section>
      <div className="troca-conteudo">
        <header className="troca-titulo">
          <h1 ref={tituloRef} tabIndex={-1}>Troca de times</h1>
          <button className="button button-text" onClick={onEditar}>Editar placar</button>
        </header>
        <p className="instrucao troca-criterio">Partida {String(proxima.numero).padStart(2, '0')} / {explicarTroca(troca)}</p>
        <div className="troca-listas">
          <Movimentos atual={quadra} proxima={proxima} />
        </div>
        <div className="troca-secoes">
          <details className="detalhes">
            <summary>Próximas escalações</summary>
            <Escalacoes quadra={proxima} titulo="Próximas escalações" />
          </details>
          <details className="detalhes">
            <summary>Fila de espera</summary>
            <Fila quadra={proxima} onChange={onAjustar} recolhida />
          </details>
          <Ajuste quadra={proxima} onChange={onAjustar} />
        </div>
      </div>
    </div>
  )
}

function TemaIcone({ claro }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      {claro ? <><circle cx="12" cy="12" r="4.5" /><path d="M12 1.8v2.5m0 15.4v2.5M1.8 12h2.5m15.4 0h2.5M4.8 4.8l1.8 1.8m10.8 10.8 1.8 1.8m0-14.4-1.8 1.8M6.6 17.4l-1.8 1.8" /></>
        : <path d="M20.1 15.3A8.7 8.7 0 0 1 8.7 3.9 8.8 8.8 0 1 0 20.1 15.3ZM16.4 3.7v3m-1.5-1.5h3M21 8.2v2m-1-1h2" />}
    </svg>
  )
}

export default function App() {
  const [tema, setTema] = useState('claro')
  const [etapa, setEtapa] = useState(0)
  const [presentes, setPresentes] = useState([])
  const [quadra, setQuadra] = useState(null)
  const [placar, setPlacar] = useState(placarVazio)
  const [troca, setTroca] = useState(null)
  const [editandoPlacar, setEditandoPlacar] = useState(false)
  const trocaVisivel = troca && !editandoPlacar
  const areaRef = useRef(null)
  const tituloRef = useRef(null)
  const titulo = etapa === 0 ? 'Lista de presença' : etapa === 1 ? 'Escalações'
      : trocaVisivel ? 'Troca de times' : `Partida ${quadra.numero}`
  const tituloAnterior = useRef(titulo)
  const marcados = atletasDeTeste.filter(({ id }) => presentes.includes(id))
  const faltam = Math.max(0, 8 - marcados.length)

  useEffect(() => {
    if (tituloAnterior.current === titulo) return
    tituloAnterior.current = titulo
    areaRef.current?.scrollTo(0, 0)
    tituloRef.current?.focus({ preventScroll: true })
  }, [titulo])

  function sortear(atletas) {
    setQuadra(sortearTimes(atletas))
    setEtapa(1)
  }

  function confirmarResultado(resultado) {
    // A troca depende de quem venceu ou do empate, sem usar a quantidade de gols.
    const mesmoDesfecho = troca && Math.sign(troca.placar.azul - troca.placar.amarelo)
      === Math.sign(resultado.azul - resultado.amarelo)
    setTroca(mesmoDesfecho ? { ...troca, placar: resultado } : calcularTroca(quadra, resultado))
    setEditandoPlacar(false)
  }

  function avancar() {
    setQuadra(troca.proxima)
    setTroca(null)
    setPlacar(placarVazio)
  }

  function novaSimulacao() {
    setEtapa(0)
    setQuadra(null)
    setPresentes([])
    setTroca(null)
    setEditandoPlacar(false)
    setPlacar(placarVazio)
  }

  const proximoTema = tema === 'claro' ? 'escuro' : 'claro'
  const acao = etapa === 0 ? { texto: 'Sortear times', executar: () => sortear(marcados), bloqueada: faltam > 0 }
    : etapa === 1 ? { texto: 'Simular partida', executar: () => setEtapa(2) }
      : trocaVisivel ? { texto: 'Iniciar próxima partida', executar: avancar } : null

  return (
    <div className="app" data-tema={tema}>
      <a className="pular-tela" href="#tela">Ir para o conteúdo</a>
      <header className="topbar">
        <div className="container clube">
          <div className="brand">
            <Escudo /><strong>FTC</strong>
            <div><span>Futsal Tríplice Coroa</span><small>Temporada 2027</small><small className="nota-previa">Prévia / Dados fictícios</small></div>
          </div>
          <button className="button theme-button" aria-label={`Ativar tema ${proximoTema}`} title={`Ativar tema ${proximoTema}`} onClick={() => setTema(proximoTema)}>
            <TemaIcone claro={tema === 'escuro'} />
          </button>
        </div>
        <div className="container passos">
          <ol aria-label="Etapas da simulação">
            {etapas.map((nome, indice) => <li key={nome} aria-current={etapa === indice ? 'step' : undefined}>{nome}</li>)}
          </ol>
        </div>
      </header>
      <main className="area-tela" id="tela" ref={areaRef} aria-label={titulo} tabIndex={0}>
        <div className="container tela">
          {etapa === 0 && <Presenca presentes={presentes} marcados={marcados} onChange={setPresentes} tituloRef={tituloRef} />}
          {etapa === 1 && (
            <Sorteio
              quadra={quadra} onChange={setQuadra}
              onRefazer={() => sortear(marcados)} onVoltar={() => setEtapa(0)} tituloRef={tituloRef}
            />
          )}
          {etapa === 2 && !trocaVisivel && (
            <div className="partida">
              <header className="partida-titulo">
                <h1 ref={tituloRef} tabIndex={-1}>{titulo}</h1>
                <p className="instrucao">Informe um placar final para simular a troca.</p>
              </header>
              <div className="fluxo">
                <aside className="quadra-lateral" aria-label="Simulação da partida">
                  <ResultadoTeste placar={placar} setPlacar={setPlacar} onCalcular={confirmarResultado} />
                  <Atrasados
                    ausentes={atletasDeTeste.filter(({ id }) => !presentes.includes(id))}
                    onRegistrar={(atleta) => {
                      setQuadra((antes) => registrarAtrasado(antes, atleta))
                      setPresentes((antes) => antes.includes(atleta.id) ? antes : [...antes, atleta.id])
                      setTroca(null)
                    }}
                  />
                  <button className="button" onClick={novaSimulacao}>Nova simulação</button>
                </aside>
                <div className="quadra-principal">
                  <Escalacoes quadra={quadra} />
                  <Fila quadra={quadra} />
                  <p className="instrucao" role="status">{totalPresentes(quadra)} atletas presentes.</p>
                </div>
              </div>
            </div>
          )}
          {etapa === 2 && trocaVisivel && (
            <Troca
              quadra={quadra} troca={troca}
              onAjustar={(proxima) => setTroca({ ...troca, proxima })}
              onEditar={() => setEditandoPlacar(true)} tituloRef={tituloRef}
            />
          )}
        </div>
      </main>
      {acao && (
        <footer className="acoes-tela">
          <div className="container">
            {acao.bloqueada && <p id="falta-presenca">{faltam === 1 ? 'Falta 1 atleta para sortear.' : `Faltam ${faltam} atletas para sortear.`}</p>}
            <button className="button primary avancar" disabled={acao.bloqueada} aria-describedby={acao.bloqueada ? 'falta-presenca' : undefined} onClick={acao.executar}>
              {acao.texto}<span className="seta" aria-hidden="true" />
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
