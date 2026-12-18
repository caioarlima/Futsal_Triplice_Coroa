import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const destinos = ['inicio','pelada','presencas','equipes','sumula','conferencia','mais','rankings','atletas','perfil','historico','premiacao','galeria','financeiro','relatorios','configuracoes','nova','identidade','quadra'];
async function abrir(page: Page, id: string) {
  await page.goto(`/#${id}`);
  const acesso = page.getByRole('button', { name: /^Simular acesso a / });
  if (await acesso.isVisible()) await acesso.click();
  await page.evaluate(() => document.fonts.ready);
}

async function verificarBotoes(page: Page, contexto: string) {
  const problemas = await page.evaluate(() => {
    const raiz = document.querySelector('dialog[open]') || document;
    const visivel = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[inert]');
    const botoes = [...raiz.querySelectorAll<HTMLElement>('button')].filter(visivel);
    const erros: string[] = [];
    for (const b of botoes) {
      const r = b.getBoundingClientRect();
      const nome = (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 60);
      if (r.height < 47.9 || r.width < 47.9) erros.push(`Toque ${nome}: ${r.width}x${r.height}`);
      if (b.scrollWidth > b.clientWidth + 1) erros.push(`Texto excede botão: ${nome}`);
      if (!b.matches('.botao')) continue;
      let el: Element = b;
      for (let nivel = 0; nivel < 3 && el.parentElement && !el.parentElement.matches('main,dialog'); nivel++, el = el.parentElement) {
        for (const v of [el.previousElementSibling, el.nextElementSibling]) {
          if (!v || !visivel(v) || v.matches('.sr-only,script')) continue;
          const s = v.getBoundingClientRect();
          if (Math.min(r.right + 4, s.right) - Math.max(r.left, s.left) > 1 && Math.min(r.bottom + 4, s.bottom) - Math.max(r.top, s.top) > 1) erros.push(`Sombra em vizinho: ${nome} / ${v.className || v.tagName}`);
        }
      }
      const painel = b.closest('.painel-time,.conteudo-quadra .painel,dialog');
      if (painel) {
        const p = painel.getBoundingClientRect();
        if (r.left < p.left - 1 || r.right + 4 > p.right + 1) erros.push(`Botão excede painel: ${nome}`);
      }
    }
    return erros;
  });
  expect(problemas, contexto).toEqual([]);
}

for (const width of [320, 360, 390, 430, 1440]) {
  test(`${width}px: botões têm toque confortável, texto e sombra sem colisão`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 900 });
    for (const id of destinos) {
      await abrir(page, id);
      await verificarBotoes(page, id);
      if (id === 'financeiro') for (const aba of ['Caixa','Gastos','Tarifas e vínculos']) {
        await page.getByRole('button', { name: aba, exact: true }).click();
        await verificarBotoes(page, `financeiro ${aba}`);
      }
    }
    const corrigir = page.getByRole('button', { name: 'Corrigir último gol', exact: true });
    const respiro = await corrigir.evaluate(el => el.getBoundingClientRect().top - [...document.querySelectorAll('.linha-lance')].at(-1)!.getBoundingClientRect().bottom);
    expect(respiro).toBeGreaterThanOrEqual(16);
    await corrigir.focus();
    await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
    expect(await corrigir.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none' && parseFloat(getComputedStyle(el).outlineWidth) >= 2)).toBe(true);
    await corrigir.click();
    await verificarBotoes(page, 'corrigir gol');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await page.getByRole('button', { name: 'Substituir', exact: true }).click();
    await verificarBotoes(page, 'substituição');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
    await verificarBotoes(page, 'autores do gol');
  });

  test(`${width}px: goleiro visível, troca em ambos os times preserva jogo e autoria anterior`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [time, titular, adversario, autor] of [['Azul','João','Amarelo','Vinícius'],['Amarelo','Igor','Azul','Lucas']]) {
      await page.goto('/#quadra'); await page.reload();
      const lances = await page.locator('.linha-lance').allTextContents();
      await page.getByRole('button', { name: 'Substituir', exact: true }).click();
      const d = page.getByRole('dialog');
      await expect(d.getByRole('radio', { name: 'Linha', exact: true })).toBeVisible();
      await expect(d.getByRole('radio', { name: 'Goleiro', exact: true })).toBeVisible();
      await d.getByRole('radio', { name: 'Goleiro', exact: true }).check();
      await d.getByRole('button', { name: new RegExp(`Time ${time}`) }).click();
      await expect(d.locator('[aria-label="Atletas em quadra"] .atleta-troca')).toHaveCount(1);
      await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca')).toHaveCount(1);
      await expect(d).not.toContainText('Entra Bruno');
      await d.getByRole('button', { name: `Sai ${titular}`, exact: true }).click();
      await d.getByRole('button', { name: 'Entra Henrique', exact: true }).click();
      await expect(d.locator('.resumo-substituicao')).toContainText(titular);
      await expect(d.locator('.resumo-substituicao')).toContainText('Henrique');
      await expect(d.locator('.resumo-substituicao')).toContainText('Goleiro');
      await verificarBotoes(page, 'resumo do goleiro');
      expect((await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([]);
      await d.getByRole('button', { name: 'Confirmar substituição', exact: true }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.locator('.placar-numeros b')).toHaveText(['2','1']);
      await expect(page.locator('.relogio')).toHaveText('04:32');
      expect(await page.locator('.linha-lance').allTextContents()).toEqual(lances);
      await expect(page.locator('.placar')).toContainText('Henrique no gol');
      await page.getByRole('button', { name: `Gol ${adversario}`, exact: true }).click();
      await expect(d).toContainText('Goleiro que sofreu: Henrique');
      await d.getByRole('button', { name: autor, exact: true }).click();
      await expect(page.locator('.linha-lance').first()).toContainText('Henrique');
      expect((await page.locator('.linha-lance').allTextContents()).slice(1)).toEqual(lances);
      await page.goto('/#equipes');
      const equipe = page.locator(`.painel-time.${time.toLowerCase()}`);
      await expect(equipe.locator('.goleiro-equipe')).toContainText('Henrique');
      await expect(equipe).toContainText(time === 'Azul' ? '1ª seguida' : '2ª seguida');
      await expect(page.locator('.filas>div').last().locator('.grupo-fila strong')).toHaveText([titular]);
      await expect(page.locator('.filas>div').first().locator('.grupo-fila strong')).toHaveText(['Bruno','André','Felipe','Tiago']);
    }
  });
}

test('goleiros mantêm ordem independente, reservas prontos e ausência informada', async ({ page }) => {
  await abrir(page, 'presencas');
  await page.locator('.linha-atleta').filter({hasText:'Marcos'}).getByRole('button', { name:'Colocar na fila', exact:true }).click();
  await abrir(page, 'quadra');
  await page.getByRole('button', {name:'Substituir',exact:true}).click();
  const d=page.getByRole('dialog');
  await d.getByRole('radio',{name:'Goleiro',exact:true}).check();
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca strong')).toHaveText(['Henrique','Marcos']);
  await d.getByRole('button',{name:'Sai João',exact:true}).click();
  await d.getByRole('button',{name:'Entra Henrique',exact:true}).click();
  await d.getByLabel('Motivo operacional').selectOption('Indisponibilidade');
  await d.getByRole('button',{name:'Confirmar substituição',exact:true}).click();
  await page.getByRole('button',{name:'Substituir',exact:true}).click();
  await d.getByRole('radio',{name:'Goleiro',exact:true}).check();
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca strong')).toHaveText(['Marcos']);
  await d.getByRole('button',{name:/Time Amarelo/}).click();
  await d.getByRole('button',{name:'Sai Igor',exact:true}).click();
  await d.getByRole('button',{name:'Entra Marcos',exact:true}).click();
  await d.getByLabel('Motivo operacional').selectOption('Indisponibilidade');
  await d.getByRole('button',{name:'Confirmar substituição',exact:true}).click();
  await page.getByRole('button',{name:'Substituir',exact:true}).click();
  await d.getByRole('radio',{name:'Goleiro',exact:true}).check();
  await expect(d).toContainText('Nenhum goleiro reserva disponível');
  await expect(d.getByRole('button',{name:'Confirmar substituição',exact:true})).toBeDisabled();
  await d.getByRole('radio',{name:'Linha',exact:true}).check();
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca strong')).toHaveText(['Bruno','André','Felipe','Tiago']);
});

test('goleiro com nome longo entra no fim da fila; cancelar preserva e botões cabem em 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await abrir(page, 'presencas');
  const nome = 'Alexandre de Demonstração com Sobrenome Muito Extenso para a Revisão';
  await page.getByRole('button', { name: 'Convidado do dia', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Nome de jogo').fill(nome);
  await d.getByLabel('Posição').selectOption('Goleiro');
  await d.getByLabel('Disponibilidade').selectOption('Na fila');
  await d.getByRole('button', { name: 'Salvar exemplo', exact: true }).click();
  await abrir(page, 'quadra');
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  await d.getByRole('radio', { name: 'Goleiro', exact: true }).check();
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca strong')).toHaveText(['Henrique', nome]);
  await d.getByRole('button', { name: 'Sai João', exact: true }).click();
  await d.getByRole('button', { name: `Entra ${nome}`, exact: true }).click();
  await verificarBotoes(page, 'goleiro com nome longo');
  await expect(d.locator('.resumo-substituicao')).toContainText(nome);
  await d.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.locator('.placar')).toContainText('João no gol');
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  await d.getByRole('radio', { name: 'Goleiro', exact: true }).check();
  await expect(d.locator('[aria-label="Reservas disponíveis"] .atleta-troca strong')).toHaveText(['Henrique', nome]);
  await d.getByRole('button', { name: 'Sai João', exact: true }).click();
  await d.getByRole('button', { name: `Entra ${nome}`, exact: true }).click();
  await d.getByRole('button', { name: 'Confirmar substituição', exact: true }).click();
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
  await expect(d.getByRole('button', { name: nome, exact: true })).toBeVisible();
  await verificarBotoes(page, 'autor do gol com nome longo');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 320, height: 420 });
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  expect(await d.getByRole('radio', { name: 'Goleiro', exact: true }).evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.top > 0 && r.bottom < innerHeight;
  })).toBe(true);
});
