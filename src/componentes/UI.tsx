import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight, CircleCheck, Info, X, type LucideIcon } from 'lucide-react';

export function Botao({ children, tipo = 'primario', icon: Icon, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tipo?: 'primario' | 'secundario' | 'dourado' | 'perigo' | 'fantasma'; icon?: LucideIcon }) {
  return <button className={`botao ${tipo} ${className}`} {...props}>{Icon && <Icon size={19} aria-hidden="true" />}{children}</button>;
}
export function Painel({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`painel ${className}`}>{children}</section>; }
export function Titulo({ titulo, descricao, voltar, acao }: { titulo: string; descricao?: string; voltar?: () => void; acao?: ReactNode }) {
  return <header className="titulo-pagina"><div>{voltar && <button className="voltar" onClick={voltar}><ArrowLeft size={17} aria-hidden="true" /> Voltar</button>}<h1>{titulo}</h1>{descricao && <p>{descricao}</p>}</div>{acao}</header>;
}
export function Selo({ children, tom = 'neutro' }: { children: ReactNode; tom?: 'verde' | 'ouro' | 'azul' | 'neutro' | 'vermelho' }) { return <span className={`selo ${tom}`}>{children}</span>; }
export function Aviso({ children, tipo = 'info' }: { children: ReactNode; tipo?: 'info' | 'atencao' | 'sucesso' | 'erro' }) { return <div className={`aviso ${tipo}`} role={tipo === 'erro' ? 'alert' : undefined}>{tipo === 'sucesso' ? <CircleCheck size={19} aria-hidden="true" /> : <Info size={19} aria-hidden="true" />}<div>{children}</div></div>; }
export function LinhaAcao({ titulo, descricao, icon: Icon, onClick, detalhe }: { titulo: string; descricao?: string; icon?: LucideIcon; onClick: () => void; detalhe?: ReactNode }) {
  return <button className="linha-acao" onClick={onClick}>{Icon && <span className="icone-linha"><Icon size={21} aria-hidden="true" /></span>}<span className="texto-linha"><strong>{titulo}</strong>{descricao && <small>{descricao}</small>}</span>{detalhe}<ChevronRight size={19} aria-hidden="true" /></button>;
}
export function Camisa({ cor, numero, pequena = false }: { cor: 'azul' | 'amarelo' | 'roxo' | 'verde'; numero?: string | number; pequena?: boolean }) {
  const alturas = { azul: 1267, amarelo: 1295, roxo: 1320, verde: 1301 };
  return <span className={`camisa ${pequena ? 'pequena' : ''}`} role="img" aria-label={`Uniforme ${cor} da FTC · frente${numero && numero !== 'FTC' ? ` · ${numero}` : ''}`}><img src={`/uniformes/uniforme-${cor}.jpg`} width={1600} height={alturas[cor]} alt="" decoding="async" /></span>;
}
export function Avatar({ nome, cor = 'azul' }: { nome: string; cor?: string }) { return <span className={`avatar ${cor}`} aria-hidden="true">{nome.split(' ').map(p => p[0]).slice(0, 2).join('')}</span>; }
export function Dialogo({ titulo, children, fechar }: { titulo: string; children: ReactNode; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fecharRef = useRef(fechar); fecharRef.current = fechar;
  useEffect(() => {
    const viewport = window.visualViewport;
    const ajustar = () => { ref.current?.style.setProperty('--altura-visivel', `${viewport?.height ?? window.innerHeight}px`); ref.current?.style.setProperty('--topo-visivel', `${viewport?.offsetTop ?? 0}px`); };
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ajustar(); viewport?.addEventListener('resize', ajustar); viewport?.addEventListener('scroll', ajustar);
    return () => { document.body.style.overflow = anterior; viewport?.removeEventListener('resize', ajustar); viewport?.removeEventListener('scroll', ajustar); };
  }, []);
  useEffect(() => { const anterior = document.activeElement as HTMLElement | null; const d = ref.current; d?.showModal(); const cancelar = (e: Event) => { e.preventDefault(); fecharRef.current(); }; d?.addEventListener('cancel', cancelar); return () => { d?.removeEventListener('cancel', cancelar); d?.close(); anterior?.focus(); }; }, []);
  return <dialog ref={ref} className="dialogo" aria-labelledby="titulo-dialogo" onKeyDown={e => {
    if (e.key !== 'Tab') return;
    const focaveis = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')).filter(el => el.getClientRects().length > 0);
    const primeiro = focaveis[0]; const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro) { e.preventDefault(); return; }
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  }}><div className="dialogo-topo"><h2 id="titulo-dialogo">{titulo}</h2><button className="botao-icone" aria-label="Fechar janela" onClick={fechar}><X size={21} /></button></div><div className="dialogo-conteudo">{children}</div></dialog>;
}
export function Vazio({ titulo, descricao, acao }: { titulo: string; descricao: string; acao?: ReactNode }) { return <div className="vazio"><div className="vazio-marca"><Info size={26} aria-hidden="true" /></div><h2>{titulo}</h2><p>{descricao}</p>{acao}</div>; }
export function Campo({ titulo, children }: { titulo: string; children: ReactNode }) { return <label className="campo"><span>{titulo}</span>{children}</label>; }
