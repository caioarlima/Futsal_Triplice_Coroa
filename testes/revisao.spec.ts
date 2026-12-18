import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { centavos, financeiroInicial, movimentacoes } from '../src/dados/financeiro';

async function abrir(page: Page, destino: string) {
  await page.goto(`/#${destino}`);
  if (['financeiro','relatorios','rankings','atletas','perfil','historico','premiacao','galeria','configuracoes','nova'].includes(destino)) await page.getByRole('button', { name: /^Simular acesso a / }).click();
  await expect(page.locator('main h1')).toBeVisible();
}

test('substituição confirma formação e autores sem alterar placar relógio ou lances', async ({ page }) => {
  await abrir(page, 'quadra');
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click();
  await d.getByRole('button', { name: 'Entra Bruno', exact: true }).click();
  await expect(d.locator('.resumo-substituicao')).toContainText('Lucas');
  await expect(d.locator('.resumo-substituicao')).toContainText('Bruno');
  await d.getByRole('button', { name: 'Confirmar substituição', exact: true }).click();
  await expect(page.locator('.placar-numeros b')).toHaveText(['2', '1']);
  await expect(page.locator('.relogio')).toHaveText('04:32');
  await expect(page.locator('.linha-lance')).toHaveCount(3);
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
  await expect(d.getByRole('button', { name: 'Bruno', exact: true })).toBeVisible();
  await expect(d.getByRole('button', { name: 'Lucas', exact: true })).toHaveCount(0);
});

test('centavos rejeitam formato inválido e movimentos excluem isentos pendentes e cancelados', () => {
  expect(centavos('35,00')).toBe(3500);
  expect(centavos('1.234,56')).toBe(123456);
  expect(centavos('0,10')! + centavos('0,20')!).toBe(30);
  for (const valor of ['-1,00', '1,001', '35.50', 'abc', '', '99999999999999']) expect(centavos(valor)).toBeNull();
  const f = financeiroInicial();
  const entradas = movimentacoes(f, '2027-08-01', '2027-08-31');
  expect(entradas).toHaveLength(3);
  expect(entradas.reduce((t, m) => t + m.centavos, 0)).toBe(12000);
  expect(movimentacoes(f, '2027-08-06', '2027-08-31')).toEqual([]);
});

test('cancelar troca não altera formação; equipe e função limpam seleção e goleiros são independentes', async ({ page }) => {
  await abrir(page, 'quadra');
  const abrirTroca = () => page.getByRole('button', { name: 'Substituir', exact: true }).click();
  await abrirTroca(); const d = page.getByRole('dialog');
  await expect(d.getByRole('button', { name: 'Sai Vinícius', exact: true })).toHaveCount(0);
  await expect(d.getByRole('button', { name: 'Entra Henrique', exact: true })).toHaveCount(0);
  await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click();
  await d.getByRole('button', { name: 'Entra Bruno', exact: true }).click();
  await d.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await abrirTroca(); await expect(d.getByRole('button', { name: 'Sai Lucas', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click();
  await d.getByRole('button', { name: 'Entra Bruno', exact: true }).click();
  await d.getByRole('button', { name: /Time Amarelo/ }).click();
  await expect(d.getByRole('button', { name: 'Confirmar substituição', exact: true })).toBeDisabled();
  await expect(d.getByRole('button', { name: 'Sai Lucas', exact: true })).toHaveCount(0);
  await d.getByLabel('Função da substituição').selectOption('Goleiro');
  await expect(d.locator('[aria-label="Atletas em quadra"] .atleta-troca')).toHaveCount(1);
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca')).toHaveCount(1);
  await d.getByRole('button', { name: 'Sai Igor', exact: true }).click();
  await d.getByRole('button', { name: 'Entra Henrique', exact: true }).click();
  await d.getByRole('button', { name: 'Confirmar substituição', exact: true }).click();
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
  await expect(d).toContainText('Goleiro que sofreu: Henrique');
  await d.getByRole('button', { name: 'Pedro', exact: true }).click();
  await expect(page.locator('.linha-lance').first()).toContainText('Henrique');
  await abrirTroca(); await d.getByLabel('Função da substituição').selectOption('Goleiro');
  await expect(d).toContainText('Igor');
  await d.getByLabel('Função da substituição').selectOption('Linha');
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca')).toHaveCount(4);
});

test('ausentes indisponíveis e quem se prepara não entram; sem reservas informa estado', async ({ page }) => {
  await abrir(page, 'presencas');
  for (const nome of ['Bruno','André','Felipe','Tiago']) await page.locator('.linha-atleta').filter({ hasText: nome }).getByRole('button', { name: 'Retirar da disponibilidade' }).click();
  await page.locator('.linha-atleta').filter({ hasText: 'Gabriel' }).getByRole('button', { name: 'Só marcar presença' }).click();
  await page.goto('/#quadra'); await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  const d = page.getByRole('dialog');
  await expect(d).toContainText('Nenhum substituto disponível');
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca')).toHaveCount(0);
  await expect(d.getByRole('button', { name: 'Confirmar substituição', exact: true })).toBeDisabled();
  await d.getByLabel('Função da substituição').selectOption('Goleiro');
  await expect(d.getByRole('button', { name: 'Entra Henrique', exact: true })).toBeVisible();
});

test('troca repetida não duplica atleta e ajustes refletem fila e sequência dos times', async ({ page }) => {
  await abrir(page, 'equipes'); const azul = page.locator('.painel-time.azul');
  await expect(azul).toContainText('1ª seguida');
  await azul.getByRole('button', { name: 'Ajustar escalação' }).click();
  const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click();
  await d.getByRole('button', { name: 'Entra Bruno', exact: true }).click();
  await d.getByRole('button', { name: 'Confirmar substituição' }).evaluate((el: HTMLButtonElement) => { el.click(); el.click(); });
  await expect(azul.locator('.jogador-equipe')).toHaveCount(4);
  await expect(azul).toContainText('Bruno'); await expect(azul).not.toContainText('Lucas');
  await expect(azul).toContainText('1ª seguida');
  await expect(page.locator('.filas').first()).toContainText('Lucas');
  const fila = page.locator('.filas>div').first().locator('.grupo-fila strong');
  await expect(fila).toHaveText(['André','Felipe','Tiago','Lucas']);
});

test('relatório usa gastos e pagamentos da sessão e filtra data efetiva', async ({ page }) => {
  await abrir(page, 'financeiro'); await page.getByRole('button', { name: 'Gastos', exact: true }).click();
  await page.getByRole('button', { name: 'Cadastrar gasto' }).click(); const d = page.getByRole('dialog');
  await d.getByLabel('Descrição', { exact: true }).fill('Água de demonstração'); await d.getByLabel('Valor em reais', { exact: true }).fill('35,00');
  await d.getByRole('button', { name: 'Revisar gasto' }).click(); await d.getByRole('button', { name: 'Confirmar cadastro' }).click();
  await page.getByRole('button', { name: 'Relatório financeiro', exact: true }).click();
  await page.getByRole('button', { name: /^Simular acesso a / }).click();
  await page.getByRole('button', { name: 'Mostrar prévia de PDF' }).click();
  await expect(page.locator('.totais-caixa strong')).toHaveText([/120,00/, /35,00/, /85,00/]);
  await page.getByLabel('De', { exact: true }).fill('2027-08-06');
  await expect(page.locator('.arquivo-previa')).toHaveCount(0);
  await page.getByRole('button', { name: 'Mostrar prévia de PDF' }).click();
  await expect(page.locator('.totais-caixa strong')).toHaveText([/0,00/, /0,00/, /0,00/]);
});

test('gasto inválido é recusado e cancelar cadastro ou edição mantém valores', async ({ page }) => {
  await abrir(page, 'financeiro'); await page.getByRole('button', { name: 'Gastos', exact: true }).click();
  await page.getByRole('button', { name: 'Cadastrar gasto' }).click(); const d = page.getByRole('dialog');
  await d.getByLabel('Descrição', { exact: true }).fill('Teste fictício');
  for (const valor of ['-5,00','35,001','1.50','0']) {
    await d.getByLabel('Valor em reais', { exact: true }).fill(valor); await d.getByRole('button', { name: 'Revisar gasto' }).click(); await expect(d.getByRole('alert')).toBeVisible();
  }
  await d.getByLabel('Valor em reais', { exact: true }).fill('0,10'); await d.getByRole('button', { name: 'Revisar gasto' }).click();
  await d.getByRole('button', { name: 'Cancelar', exact: true }).click(); await expect(page.locator('.movimentacao')).toHaveCount(0);
});

for (const width of [320,360,390,430,1440]) test(`todas as telas e abas financeiras em ${width}px`, async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width, height: 900 });
  for (const id of ['inicio','pelada','presencas','equipes','sumula','conferencia','mais','rankings','atletas','perfil','historico','premiacao','galeria','financeiro','relatorios','configuracoes','nova','identidade','quadra']) {
    await abrir(page, id);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} ${width}`).toBe(true);
    if (id === 'financeiro') for (const aba of ['Caixa','Gastos','Tarifas e vínculos']) {
      const b = page.getByRole('button', { name: aba, exact: true }); await b.click();
      expect(await b.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), aba).toBe(true);
    }
    if (width < 768 && id !== 'quadra') {
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      const nav = await page.locator('.navegacao-mobile').boundingBox(); const main = await page.locator('main').boundingBox();
      expect(main!.y + main!.height).toBeLessThanOrEqual(nav!.y + 1);
    }
  }
});

test('diálogos de troca e gastos passam acessibilidade e cabem com viewport reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 420 });
  await abrir(page, 'financeiro'); await page.getByRole('button', { name: 'Gastos', exact: true }).click(); await page.getByRole('button', { name: 'Cadastrar gasto' }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Descrição', { exact: true }).fill('Nome de gasto fictício muito extenso para conferir a quebra de linhas');
  await d.getByRole('button', { name: 'Revisar gasto' }).scrollIntoViewIfNeeded();
  expect(await d.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  expect((await d.boundingBox())!.height).toBeLessThan(420);
  expect((await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([]);
  await page.goto('about:blank'); await abrir(page, 'quadra'); await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click(); await d.getByRole('button', { name: 'Entra Bruno', exact: true }).click();
  await d.getByRole('button', { name: 'Confirmar substituição' }).scrollIntoViewIfNeeded();
  expect(await d.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  expect((await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([]);
});

test('nomes extensos e lista grande de reservas cabem em 320px e continuam editáveis nos lances', async ({ page }) => {
  test.setTimeout(90000); await page.setViewportSize({ width: 320, height: 780 }); await abrir(page, 'presencas');
  const longo = 'Alexandre de Demonstração com Sobrenome Muito Extenso para Conferir a Interface';
  for (let i = 0; i < 12; i++) {
    await page.getByRole('button', { name: 'Convidado do dia', exact: true }).click();
    const d = page.getByRole('dialog'); await d.getByLabel('Nome de jogo').fill(i === 0 ? longo : `Reserva fictício ${i}`);
    await d.getByLabel('Disponibilidade').selectOption('Na fila'); await d.getByRole('button', { name: 'Salvar exemplo' }).click();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/#quadra'); await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  const d = page.getByRole('dialog'); await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca')).toHaveCount(16);
  await d.getByLabel('Buscar reserva').fill('Alexandre'); await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca')).toHaveCount(1);
  await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click(); await d.getByRole('button', { name: `Entra ${longo}`, exact: true }).click();
  expect(await d.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await d.getByRole('button', { name: 'Confirmar substituição' }).click();
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click(); await d.getByRole('button', { name: longo, exact: true }).click();
  const lance = page.locator('.linha-lance').first(); await expect(lance).toContainText(longo);
  expect(await lance.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await lance.click(); await page.getByRole('button', { name: 'Corrigir gol', exact: true }).click();
  await expect(d.getByLabel('Quem marcou')).toHaveValue(longo);
});

test('lista extensa de gastos, descrição longa, filtros e saldo negativo', async ({ page }) => {
  test.setTimeout(90000); await page.setViewportSize({ width: 320, height: 780 }); await abrir(page, 'financeiro');
  await page.getByRole('button', { name: 'Gastos', exact: true }).click();
  const longo = 'Locação fictícia de materiais para treinamento com descrição extensa sem abreviar informações';
  for (let i = 0; i < 8; i++) {
    await page.getByRole('button', { name: 'Cadastrar gasto' }).click(); const d = page.getByRole('dialog');
    await d.getByLabel('Descrição', { exact: true }).fill(i === 0 ? longo : `Gasto fictício ${i}`);
    await d.getByLabel('Valor em reais', { exact: true }).fill('20,10'); await d.getByRole('button', { name: 'Revisar gasto' }).click();
    await d.getByRole('button', { name: 'Confirmar cadastro' }).click();
  }
  await expect(page.locator('.movimentacao')).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Caixa', exact: true }).click();
  await expect(page.locator('.totais-caixa strong')).toHaveText([/120,00/, /160,80/, /-.*40,80/]);
  await page.getByLabel('De', { exact: true }).fill('2027-08-06'); await expect(page.locator('.movimentacao')).toHaveCount(0);
  await page.getByLabel('Até', { exact: true }).fill('2027-08-01'); await expect(page.getByRole('alert')).toContainText('período válido');
});

test('próxima formação usa a fila atual após substituição e atualiza autores ao iniciar', async ({ page }) => {
  await abrir(page, 'quadra'); await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  const d = page.getByRole('dialog'); await d.getByRole('button', { name: 'Sai Lucas', exact: true }).click();
  await d.getByRole('button', { name: 'Entra Bruno', exact: true }).click(); await d.getByRole('button', { name: 'Confirmar substituição' }).click();
  await page.getByRole('button', { name: 'Encerrar partida', exact: true }).click(); await d.getByRole('button', { name: 'Encerrar partida', exact: true }).click();
  await expect(page.locator('.troca-bloco').last()).toContainText('André, Felipe, Tiago e Lucas');
  await page.getByLabel('Conferi quem sai, quem entra e a ordem dos goleiros.').check(); await page.getByRole('button', { name: 'Iniciar próxima partida' }).click();
  await page.getByLabel('Confirmo a duração somente para este exemplo.').check(); await page.getByRole('button', { name: 'Iniciar partida', exact: true }).click();
  await page.getByRole('button', { name: 'Gol Amarelo', exact: true }).click();
  await expect(d.getByRole('button', { name: 'André', exact: true })).toBeVisible();
  await expect(d.getByRole('button', { name: 'Vinícius', exact: true })).toHaveCount(0);
});

test('titular que volta a ficar pronto recupera sua vaga sem se duplicar na fila', async ({ page }) => {
  await abrir(page, 'presencas'); const linha = page.locator('.linha-atleta').filter({ hasText: 'Lucas' });
  await linha.getByRole('button', { name: 'Retirar da disponibilidade' }).click();
  await linha.getByRole('button', { name: 'Voltar a se preparar', exact: true }).click();
  await linha.getByRole('button', { name: 'Liberar', exact: true }).click();
  await expect(linha).toContainText('Em quadra');
  await page.goto('/#quadra'); await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Lucas', exact: true })).toBeVisible();
});

test('gastos conferem caixa e relatório, edição e cancelamento pedem confirmação', async ({ page }) => {
  await abrir(page, 'financeiro');
  await page.getByRole('button', { name: 'Gastos', exact: true }).click();
  await page.getByRole('button', { name: 'Cadastrar gasto', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Descrição', { exact: true }).fill('Bola de demonstração');
  await d.getByLabel('Valor em reais', { exact: true }).fill('35,00');
  await d.getByRole('button', { name: 'Revisar gasto', exact: true }).click();
  await expect(d).toContainText('R$ 35,00');
  await d.getByRole('button', { name: 'Confirmar cadastro', exact: true }).click();
  await page.getByRole('button', { name: 'Caixa', exact: true }).click();
  await expect(page.locator('.totais-caixa strong')).toHaveText([/120,00/, /35,00/, /85,00/]);
  await page.getByRole('button', { name: 'Gastos', exact: true }).click();
  await page.getByRole('button', { name: 'Editar gasto', exact: true }).click();
  await d.getByLabel('Valor em reais', { exact: true }).fill('99,00');
  await d.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.locator('.movimentacao')).toContainText('35,00');
  await page.getByRole('button', { name: 'Editar gasto', exact: true }).click();
  await d.getByLabel('Valor em reais', { exact: true }).fill('40,10');
  await d.getByRole('button', { name: 'Revisar gasto', exact: true }).click();
  await d.getByRole('button', { name: 'Confirmar edição', exact: true }).click();
  await page.getByRole('button', { name: 'Cancelar gasto', exact: true }).click();
  await d.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.locator('.movimentacao')).toContainText('40,10');
  await page.getByRole('button', { name: 'Cancelar gasto', exact: true }).click();
  await d.getByRole('button', { name: 'Confirmar cancelamento', exact: true }).click();
  await page.getByRole('button', { name: 'Caixa', exact: true }).click();
  await expect(page.locator('.totais-caixa strong')).toHaveText([/120,00/, /0,00/, /120,00/]);
});
