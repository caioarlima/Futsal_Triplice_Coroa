export function dataDaPrevia(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(new Date(`${iso}T12:00:00Z`));
}
export function numeroDaPrevia(numero: number) { return String(numero).padStart(2, '0'); }
