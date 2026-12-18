import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const pasta = 'docs/capturas/revisao-18';
await mkdir(pasta, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const capturas = [];
async function capturar(page, nome, width) {
  if (!await page.getByRole('dialog').isVisible() && await page.getByRole('button', { name: 'Fechar aviso', exact: true }).isVisible()) await page.getByRole('button', { name: 'Fechar aviso', exact: true }).click();
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode().catch(() => {}))); });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const arquivo = `${nome}-${width}.png`;
  // Na composição longa, a barra fixa iria para o meio da imagem, na altura
  // do viewport original. Posicioná-la no fim é apenas um ajuste de captura.
  // As capturas *-fim-viewport abaixo verificam o layout real, sem este estilo.
  await page.screenshot({ path: `${pasta}/${arquivo}`, fullPage: true, animations: 'disabled', style: '.app { position: relative; } .navegacao-mobile { position: absolute; }' });
  capturas.push({ arquivo, nome, width });
}
async function capturarFim(page, nome, width) {
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const arquivo = `${nome}-fim-viewport-${width}.png`;
  await page.screenshot({ path: `${pasta}/${arquivo}`, animations: 'disabled' });
  capturas.push({ arquivo, nome: `${nome} · fim da rolagem, layout real`, width });
}
for (const width of [320, 360, 390, 430, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width < 768 ? 900 : 1100 } });
  for (const destino of ['inicio','pelada','presencas','equipes','sumula','conferencia','mais','rankings','atletas','perfil','historico','premiacao','galeria','configuracoes','nova','identidade']) {
    await page.goto(`http://127.0.0.1:4173/#${destino}`);
    const acesso = page.getByRole('button', { name: /^Simular acesso a / });
    if (await acesso.isVisible()) await acesso.click();
    await capturar(page, `botoes-${destino}`, width);
  }
  await page.goto('http://127.0.0.1:4173/#financeiro');
  await capturar(page, 'botoes-acesso', width);
  await page.getByRole('button', { name: /^Simular acesso a / }).click();
  await capturar(page, 'financeiro', width);
  await capturarFim(page, 'financeiro', width);
  await page.getByRole('button', { name: 'Tarifas e vínculos', exact: true }).click();
  await capturar(page, 'tarifas', width);
  await page.getByRole('button', { name: 'Gastos', exact: true }).click();
  await page.getByRole('button', { name: 'Cadastrar gasto' }).click();
  await page.getByRole('dialog').getByLabel('Descrição', { exact: true }).fill('Material esportivo de demonstração');
  await page.getByRole('dialog').getByLabel('Valor em reais', { exact: true }).fill('35,00');
  await capturar(page, 'cadastro-gasto', width);
  await page.getByRole('button', { name: 'Revisar gasto' }).click();
  await capturar(page, 'confirmacao-gasto', width);
  await page.getByRole('button', { name: 'Confirmar cadastro' }).click();
  await capturar(page, 'gastos', width);
  await capturarFim(page, 'gastos', width);
  await page.getByRole('button', { name: 'Caixa', exact: true }).click();
  await capturar(page, 'caixa', width);
  await page.locator('.totais-caixa').screenshot({ path: `${pasta}/totais-caixa-${width}.png`, animations: 'disabled' });
  capturas.push({ arquivo: `totais-caixa-${width}.png`, nome: 'totais-caixa', width });
  await page.getByRole('button', { name: 'Relatório financeiro', exact: true }).click();
  await page.getByRole('button', { name: /^Simular acesso a / }).click();
  await page.getByRole('button', { name: 'Mostrar prévia de PDF' }).click();
  await capturar(page, 'relatorio', width);
  await page.goto('about:blank');
  await page.goto('http://127.0.0.1:4173/#quadra');
  await capturar(page, 'quadra-lances', width);
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  const dialogo = page.getByRole('dialog');
  await capturar(page, 'substituicao', width);
  await dialogo.getByRole('button', { name: /Time Amarelo/ }).click();
  await capturar(page, 'substituicao-amarelo', width);
  await dialogo.getByRole('button', { name: /Time Azul/ }).click();
  await dialogo.getByRole('button', { name: 'Sai Lucas', exact: true }).click();
  await dialogo.getByRole('button', { name: 'Entra Bruno', exact: true }).click();
  await dialogo.getByRole('button', { name: 'Confirmar substituição' }).scrollIntoViewIfNeeded();
  await capturar(page, 'resumo-substituicao', width);
  await dialogo.getByRole('button', { name: 'Confirmar substituição' }).click();
  await page.goto('http://127.0.0.1:4173/#equipes');
  await capturar(page, 'equipes-apos-troca', width);
  await page.goto('http://127.0.0.1:4173/#quadra');
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  await dialogo.getByRole('radio', { name: 'Goleiro', exact: true }).check();
  await capturar(page, 'goleiro-azul', width);
  await dialogo.getByRole('button', { name: /Time Amarelo/ }).click();
  await capturar(page, 'goleiro-amarelo', width);
  await dialogo.getByRole('button', { name: 'Sai Igor', exact: true }).click();
  await dialogo.getByRole('button', { name: 'Entra Henrique', exact: true }).click();
  await dialogo.getByRole('button', { name: 'Confirmar substituição' }).scrollIntoViewIfNeeded();
  await capturar(page, 'goleiro-resumo-amarelo', width);
  await dialogo.getByRole('button', { name: /Time Azul/ }).click();
  await dialogo.getByRole('button', { name: 'Sai João', exact: true }).click();
  await dialogo.getByRole('button', { name: 'Entra Henrique', exact: true }).click();
  await dialogo.getByRole('button', { name: 'Confirmar substituição' }).scrollIntoViewIfNeeded();
  await capturar(page, 'goleiro-resumo-azul', width);
  await dialogo.getByRole('button', { name: 'Confirmar substituição' }).click();
  await capturar(page, 'quadra-apos-goleiro', width);
  await page.goto('http://127.0.0.1:4173/#equipes');
  await capturar(page, 'equipes-apos-goleiro', width);
  await page.goto('http://127.0.0.1:4173/#presencas');
  await page.locator('.linha-atleta').filter({ hasText: 'João' }).getByRole('button', { name: 'Retirar da disponibilidade', exact: true }).click();
  await page.getByRole('button', { name: 'Fechar aviso', exact: true }).click();
  await page.goto('http://127.0.0.1:4173/#quadra');
  await page.getByRole('button', { name: 'Substituir', exact: true }).click();
  await dialogo.getByRole('radio', { name: 'Goleiro', exact: true }).check();
  await capturar(page, 'goleiro-sem-reserva', width);
  await page.close();
}
await browser.close();
await writeFile(`${pasta}/indice.html`, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FTC · revisão de interface</title><style>body{background:#f7f1e3;color:#092653;font:16px/1.5 system-ui;margin:24px}a{color:inherit}nav{display:flex;gap:20px;flex-wrap:wrap}section{margin-block:48px}figure{margin:24px 0}img{display:block;width:100%;max-width:720px;border:2px solid #092653}figcaption{margin-bottom:8px}</style><h1>FTC · revisão de 18/12/2026</h1><p>Demonstração com dados fictícios. Chrome em viewports emulados. Interface a validar; bloco 4 bloqueado.</p><nav>${[320,360,390,430,1440].map(w => `<a href="#w${w}">${w}px</a>`).join('')}</nav>${[320,360,390,430,1440].map(w => `<section id="w${w}"><h2>${w}px</h2>${capturas.filter(c=>c.width===w).map(c=>`<figure><figcaption>${c.nome} · <a href="${c.arquivo}">abrir captura</a></figcaption><a href="${c.arquivo}"><img src="${c.arquivo}" loading="lazy" alt="${c.nome} em ${w} pixels"></a></figure>`).join('')}</section>`).join('')}</html>`);
console.log(`${capturas.length} capturas e galeria em ${pasta}/indice.html`);
