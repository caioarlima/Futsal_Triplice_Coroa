import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [320, 360, 390, 430, 1440]) {
  test(`${width}px: nomes inteiros e contidos nas colunas do placar`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const destino of ['inicio', 'pelada', 'quadra']) {
      await page.goto(`/#${destino}`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.lado-time strong')).toHaveText(['Azul', 'Amarelo']);
      const nomes = await page.locator('.lado-time strong').evaluateAll(els => els.map(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const texto = range.getBoundingClientRect();
        const coluna = el.parentElement!.getBoundingClientRect();
        return { linhas: range.getClientRects().length, contido: texto.left >= coluna.left - 1 && texto.right <= coluna.right + 1, fonte: parseFloat(getComputedStyle(el).fontSize) };
      }));
      for (const nome of nomes) {
        expect(nome.linhas, destino).toBe(1);
        expect(nome.contido, destino).toBe(true);
        expect(nome.fonte).toBeGreaterThanOrEqual(28);
      }
      const sobreposicao = await page.locator('.placar-times').evaluate(el => {
        const [azul, numeros, amarelo] = [...el.children].map(n => n.getBoundingClientRect());
        const algarismos = el.querySelector('.placar-numeros>div')!.getBoundingClientRect();
        const relogio = el.querySelector('.relogio')!.getBoundingClientRect();
        return [algarismos, relogio].some(r => r.left < azul.right - 1 || r.right > amarelo.left + 1) || numeros.left < azul.right - 1;
      });
      expect(sobreposicao, destino).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });

  test(`${width}px: seleção da substituição preserva a cor de cada time`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#quadra');
    await page.getByRole('button', { name: 'Substituir', exact: true }).click();
    const d = page.getByRole('dialog');
    for (const time of ['Azul', 'Amarelo']) {
      const botao = d.getByRole('button', { name: new RegExp(`Time ${time}`) });
      await botao.click();
      await expect(botao).toHaveAttribute('aria-pressed', 'true');
      await expect(botao).toContainText('Selecionado');
      await expect(d.locator('.times-substituicao button[aria-pressed=true]')).toHaveCount(1);
      await expect.poll(async () => {
        const cor = await botao.evaluate(el => getComputedStyle(el).backgroundColor.match(/\d+/g)!.map(Number));
        return time === 'Azul' ? cor[2] > cor[0] + 50 && cor[2] > cor[1] + 50 : cor[0] > cor[2] + 50 && cor[1] > cor[2] + 50;
      }).toBe(true);
      await d.locator('[aria-label="Atletas em quadra"] .atleta-troca').first().click();
      await d.locator('[aria-label="Reservas disponíveis"] .atleta-troca').first().click();
      const axe = await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      expect(axe.violations).toEqual([]);
    }
  });

  test(`${width}px: gastos e fim do conteúdo acessíveis acima da navegação`, async ({ page }) => {
    for (const height of [900, 420]) {
      await page.setViewportSize({ width, height });
      await page.goto('/#financeiro');
      await page.reload();
      await page.getByRole('button', { name: /^Simular acesso a / }).click();
      for (const aba of ['Competências', 'Caixa', 'Gastos', 'Tarifas e vínculos']) {
        await page.getByRole('button', { name: aba, exact: true }).click();
        await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
        const fim = await page.evaluate(() => {
          const nav = document.querySelector('.navegacao-mobile')!.getBoundingClientRect();
          const conteudo = document.querySelector('main')!.getBoundingClientRect();
          const rodape = document.querySelector('footer')!.getBoundingClientRect();
          return { conteudo: conteudo.bottom, rodape: rodape.bottom, limite: nav.height ? nav.top : innerHeight };
        });
        expect(fim.conteudo, aba).toBeLessThanOrEqual(fim.limite + 1);
        expect(fim.rodape, aba).toBeLessThanOrEqual(fim.limite + 1);
      }
      await page.getByRole('button', { name: 'Gastos', exact: true }).click();
      const cadastrar = page.getByRole('button', { name: 'Cadastrar gasto', exact: true });
      await cadastrar.evaluate(el => el.scrollIntoView({ block: 'center' }));
      expect(await cadastrar.evaluate(el => {
        const r = el.getBoundingClientRect();
        const nav = document.querySelector('.navegacao-mobile')!.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= (nav.height ? nav.top : innerHeight) && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      })).toBe(true);
      await cadastrar.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    }
  });
}
