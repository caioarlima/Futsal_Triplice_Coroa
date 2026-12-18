import { ArrowUpRight, Circle, Pause, Play } from 'lucide-react';
import type { JogoDemo } from '../tipos/interface';
import { useInterface } from './Contexto';
import { Botao, Camisa } from './UI';

export function Placar({ jogo, expandido = false, continuar, pausar }: { jogo: JogoDemo; expandido?: boolean; continuar?: () => void; pausar?: () => void }) {
  const { atletas } = useInterface();
  const goleiro = (equipe: string) => atletas.find(a => a.equipe === equipe && a.posicao === 'Goleiro')?.nome || 'Sem goleiro';
  return <section className={`placar ${expandido ? 'expandido' : ''}`} aria-label="Placar da partida atual"><div className="placar-topo"><span><Circle size={8} fill="currentColor" aria-hidden="true" />{jogo.fase === 'Em jogo' ? 'Em quadra' : jogo.fase}</span><span>Partida {String(jogo.numero).padStart(2, '0')}{jogo.ultima ? ' · Última' : ''}</span></div><div className="placar-times"><div className="lado-time"><Camisa cor="azul" numero="FTC" /><strong>Azul</strong><span>{goleiro('Azul')} no gol</span></div><div className="placar-numeros"><div><b>{jogo.azul}</b><span className="placar-separador">:</span><b>{jogo.amarelo}</b></div><span className="relogio">{jogo.tempo}</span><small>{jogo.fase === 'Prorrogação' ? 'Gol de ouro · até 2 min' : jogo.ultima ? 'Relógio crescente · até 5 gols' : 'Tempo restante · exemplo'}</small></div><div className="lado-time"><Camisa cor="amarelo" numero="FTC" /><strong>Amarelo</strong><span>{goleiro('Amarelo')} no gol</span></div></div><div className="placar-rodape"><span className="salvo-demo"><span className="ponto" /> Estado simulado · em memória</span>{continuar && <Botao tipo="dourado" onClick={continuar} icon={ArrowUpRight}>Continuar partida</Botao>}{pausar && <Botao tipo="fantasma" onClick={pausar} icon={jogo.rodando ? Pause : Play}>{jogo.rodando ? 'Pausar' : 'Retomar'}</Botao>}</div></section>;
}
