import { useState, type ReactNode } from 'react';
import { Check, LockKeyhole } from 'lucide-react';
import { Aviso, Botao, Campo } from './UI';
import { useInterface } from './Contexto';

export function FormularioDemo({ campos, confirmar = 'Salvar exemplo', aoConfirmar, aviso }: { campos: { titulo: string; valor?: string; tipo?: string; opcoes?: string[]; obrigatorio?: boolean }[]; confirmar?: string; aoConfirmar?: (dados: FormData) => void; aviso?: string }) {
  const { fechar, avisar } = useInterface();
  return <form onSubmit={e => { e.preventDefault(); const dados = new FormData(e.currentTarget); aoConfirmar?.(dados); fechar(); avisar('Exemplo atualizado nesta demonstração. Nada foi gravado.'); }}>
    {aviso && <Aviso>{aviso}</Aviso>}
    {campos.map(c => <Campo key={c.titulo} titulo={c.titulo}>{c.opcoes ? <select name={c.titulo} defaultValue={c.valor}>{c.opcoes.map(o => <option key={o}>{o}</option>)}</select> : c.tipo === 'textarea' ? <textarea name={c.titulo} defaultValue={c.valor} required={c.obrigatorio} rows={3} /> : <input name={c.titulo} type={c.tipo || 'text'} defaultValue={c.valor} required={c.obrigatorio} />}</Campo>)}
    <div className="acoes-form"><Botao tipo="secundario" onClick={fechar} type="button">Cancelar</Botao><Botao icon={Check} type="submit">{confirmar}</Botao></div>
  </form>;
}
export function ConfirmarDemo({ children, confirmar, onConfirmar, perigo = false }: { children: ReactNode; confirmar: string; onConfirmar: () => void; perigo?: boolean }) {
  const { fechar } = useInterface();
  return <><div className="prosa">{children}</div><div className="acoes-form"><Botao tipo="secundario" onClick={fechar}>Cancelar</Botao><Botao tipo={perigo ? 'perigo' : 'primario'} onClick={() => { fechar(); onConfirmar(); }}>{confirmar}</Botao></div></>;
}
export function AcessoDemo({ area, liberar, codigo = false }: { area: string; liberar: () => void; codigo?: boolean }) {
  const [etapa, setEtapa] = useState<'senha' | 'fator' | 'recuperacao'>('senha');
  const [erro, setErro] = useState(false);
  return <div className="acesso-demo"><span className="acesso-icone"><LockKeyhole size={28} /></span><Aviso tipo="atencao">Barreira visual de demonstração. Não digite senhas reais. Nenhuma proteção ou verificação de identidade é realizada.</Aviso>
    {etapa === 'recuperacao' ? <><h3>Recuperar acesso</h3><p>Na versão definitiva, a recuperação será individual e verificada por canal próprio.</p><Botao onClick={() => setEtapa('senha')} tipo="secundario">Voltar ao acesso</Botao></> : <form onSubmit={e => { e.preventDefault(); liberar(); }}>
      {!codigo && <Campo titulo="Administrador"><select><option>Presidente · exemplo</option><option>Vice · exemplo</option></select></Campo>}
      <Campo titulo={codigo ? 'Código de saída' : etapa === 'fator' ? 'Segundo fator' : 'Senha individual'}><input autoComplete="off" placeholder={codigo ? 'Código de demonstração' : 'Campo ilustrativo · não use senha real'} readOnly value={codigo ? 'DEMO' : etapa === 'fator' ? '000000' : 'demonstração'} type={etapa === 'senha' && !codigo ? 'password' : 'text'} /></Campo>
      <p className="texto-pequeno">{codigo ? 'Este código só sai do Modo Quadra. A gestão continuará bloqueada.' : `A versão definitiva pedirá senha a cada entrada em ${area}.`}</p>
      {erro && <Aviso tipo="erro">Exemplo: acesso não confirmado. Confira seus dados ou recupere o acesso.</Aviso>}
      <Botao className="largura-total" type="submit" icon={LockKeyhole}>{codigo ? 'Simular saída com código' : `Simular acesso a ${area}`}</Botao>
      <div className="links-form">{!codigo && <><button type="button" onClick={() => setEtapa(etapa === 'fator' ? 'senha' : 'fator')}>{etapa === 'fator' ? 'Voltar à senha' : 'Ver segundo fator'}</button><button type="button" onClick={() => setEtapa('recuperacao')}>Recuperar acesso</button></>}<button type="button" onClick={() => setErro(!erro)}>Simular erro de acesso</button></div>
    </form>}
  </div>;
}
