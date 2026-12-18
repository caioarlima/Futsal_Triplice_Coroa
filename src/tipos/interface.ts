export type Destino = 'inicio' | 'pelada' | 'presencas' | 'rankings' | 'mais' | 'equipes' | 'quadra' | 'sumula' | 'atletas' | 'perfil' | 'historico' | 'premiacao' | 'galeria' | 'financeiro' | 'relatorios' | 'configuracoes' | 'nova' | 'conferencia' | 'identidade';
export type Cenario = 'normal' | 'carregando' | 'vazio' | 'erro' | 'offline' | 'pendente' | 'recuperacao' | 'conflito';
export type Equipe = 'Azul' | 'Amarelo';
export interface DiaDemo { numero: number; data: string; observacao: string; minutos: string; }
export interface Atleta { id: number; nome: string; camisa: number | null; posicao: 'Goleiro' | 'Linha'; vinculo: 'Fixo' | 'Convidado' | 'Inativo'; estado: 'Em quadra' | 'Na fila' | 'Se preparando' | 'Ausente' | 'Indisponível'; equipe?: Equipe; ordem?: number; }
export interface CompetenciaDemo { mes: string; ano: number; valor: string; estado: string; dataPagamento?: string; forma?: string; }
export interface GastoDemo { id: string; data: string; descricao: string; categoria: string; centavos: number; forma: string; cancelado: boolean; }
export interface FinanceiroDemo { competencias: Record<string, CompetenciaDemo[]>; gastos: GastoDemo[]; }
export interface Lance { id: number; autor: string; equipe: Equipe; tempo: string; goleiro: string; contra: boolean; }
export interface JogoDemo { azul: number; amarelo: number; numero: number; tempo: string; rodando: boolean; fase: 'Preparada' | 'Em jogo' | 'Pausada' | 'Prorrogação' | 'Troca' | 'Conferência' | 'Encerrada'; ultima: boolean; lances: Lance[]; sequencias: Record<Equipe, number>; }
export interface Navegacao { ir: (destino: Destino) => void; avisar: (mensagem: string) => void; }
