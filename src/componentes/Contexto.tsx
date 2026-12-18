import { createContext, useContext, type ReactNode, type Dispatch, type SetStateAction } from 'react';
import type { Atleta, Cenario, Destino, JogoDemo, DiaDemo, FinanceiroDemo } from '../tipos/interface';

export interface ContextoInterface {
  dia: DiaDemo; setDia: Dispatch<SetStateAction<DiaDemo>>;
  financeiro: FinanceiroDemo; setFinanceiro: Dispatch<SetStateAction<FinanceiroDemo>>;
  destino: Destino; ir: (d: Destino) => void; cenario: Cenario; setCenario: (c: Cenario) => void;
  jogo: JogoDemo; setJogo: (j: JogoDemo | ((anterior: JogoDemo) => JogoDemo)) => void;
  atletas: Atleta[]; setAtletas: (a: Atleta[] | ((anterior: Atleta[]) => Atleta[])) => void;
  abrir: (titulo: string, conteudo: ReactNode) => void; fechar: () => void; avisar: (texto: string) => void;
  atletaSelecionado: number; setAtletaSelecionado: (id: number) => void;
  modoQuadra: boolean; setModoQuadra: (valor: boolean) => void;
}
export const Contexto = createContext<ContextoInterface | null>(null);
export function useInterface() { const c = useContext(Contexto); if (!c) throw new Error('Contexto da interface ausente'); return c; }
