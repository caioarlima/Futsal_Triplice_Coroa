import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function destino(page: Page, id: string) { await page.goto(`/#${id}`); }
async function liberar(page: Page) { await page.getByRole('button', { name: /^Simular acesso a / }).click(); }
async function entrarQuadra(page: Page) { await destino(page, 'pelada'); await page.getByRole('button', { name: 'Continuar partida', exact: true }).click(); await expect(page.getByRole('heading', { name: 'Modo Quadra', exact: true })).toBeVisible(); }

test('resumo mensal exclui a partida em andamento e mostra período vazio', async ({ page }) => {
  await page.goto('/'); const resumo = page.locator('.resumo-mensal');
  await expect(resumo.locator('.metricas-mes strong')).toHaveText(['4', '40', '126']);
  await page.getByLabel('Mês do resumo').selectOption('Fevereiro 2027');
  await expect(resumo.locator('.metricas-mes strong')).toHaveText(['0', '0', '0']);
  await page.getByLabel('Mês do resumo').selectOption('Janeiro 2028');
  await expect(resumo.getByText('Nenhuma pelada confirmada neste período fictício.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Placar da partida atual' })).toBeVisible();
});

for (const [id, titulo] of [['rankings', 'Rankings'], ['atletas', 'Atletas'], ['historico', 'Histórico'], ['premiacao', 'A Tríplice Coroa'], ['galeria', 'Galeria da FTC'], ['financeiro', 'Financeiro'], ['relatorios', 'Relatórios'], ['configuracoes', 'Configurações'], ['nova', 'Nova pelada']]) {
  test(`cada entrada em ${id} pede acesso simulado e pode ser cancelada`, async ({ page }) => {
    await destino(page, id); await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: titulo, exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Fechar janela' }).click(); await expect(page.getByRole('heading', { level: 1, name: titulo, exact: true })).toHaveCount(0);
    await page.goto(`/#${id}`); await page.reload(); await liberar(page);
    await expect(page.getByRole('heading', { level: 1, name: titulo, exact: true })).toBeVisible();
    await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Início', exact: true }).click();
    await page.goto(`/#${id}`); await page.reload(); await expect(page.getByRole('dialog')).toBeVisible();
  });
}

test('presenças mantêm goleiros primeiro na busca e atrasado pode ser preparado e liberado', async ({ page }) => {
  await destino(page, 'presencas');
  await expect(page.locator('.grupo-presenca h2')).toHaveText(['Goleiros4', 'Jogadores de linha14']);
  await page.getByLabel('Buscar por nome ou camisa').fill('1');
  await expect(page.locator('.grupo-presenca h2').first()).toContainText('Goleiros');
  await page.getByLabel('Buscar por nome ou camisa').fill('Gabriel');
  const linha = page.locator('.linha-atleta').filter({ hasText: 'Gabriel' });
  await linha.getByRole('button', { name: 'Só marcar presença' }).click();
  await expect(linha).toContainText('Se preparando');
  await linha.getByRole('button', { name: 'Liberar', exact: true }).click();
  await expect(linha).toContainText('Na fila');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('360 px: gol em dois toques, cinco autores visíveis sem rolagem e súmula livre', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 }); await entrarQuadra(page);
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
  const d = page.getByRole('dialog'); const autores = d.locator('.autores-gol button'); await expect(autores).toHaveCount(5);
  expect(await autores.last().evaluate(el => { const d = el.closest('dialog')!; return el.getBoundingClientRect().bottom <= d.getBoundingClientRect().bottom && d.scrollHeight <= d.clientHeight + 1; })).toBe(true);
  await d.getByRole('button', { name: 'Lucas', exact: true }).click();
  await expect(page.locator('.placar-numeros b')).toHaveText(['3', '1']);
  await page.getByRole('button', { name: 'Ver súmula', exact: true }).click(); await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Súmula da pelada', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click(); await expect(page.getByRole('heading', { name: 'Modo Quadra', exact: true })).toBeVisible();
});

test('correção mantém placar; cancelar exclusão conserva o gol; confirmar retira uma vez', async ({ page }) => {
  await entrarQuadra(page); await page.getByRole('button', { name: 'Corrigir último gol' }).click();
  await page.getByLabel('Quem marcou').selectOption('Pedro'); await page.getByRole('button', { name: 'Salvar exemplo' }).click();
  await expect(page.locator('.placar-numeros b')).toHaveText(['2', '1']);
  await page.locator('.linha-lance').first().click(); await page.getByRole('button', { name: 'Excluir gol', exact: true }).click();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click(); await expect(page.locator('.placar-numeros b')).toHaveText(['2', '1']);
  await page.locator('.linha-lance').first().click(); await page.getByRole('button', { name: 'Excluir gol', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar exclusão' }).click(); await expect(page.locator('.placar-numeros b')).toHaveText(['1', '1']);
  await expect(page.locator('.linha-lance')).toHaveCount(2);
});

test('revezamento abre ao terminar e a próxima formação não pede código', async ({ page }) => {
  await entrarQuadra(page); await page.getByRole('button', { name: 'Encerrar partida', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Encerrar partida', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Próxima formação' })).toBeVisible();
  await expect(page.getByText('Amarelo sai após duas partidas seguidas, mesmo vencendo.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Conferi quem sai, quem entra e a ordem dos goleiros.' }).check();
  await page.getByRole('button', { name: 'Iniciar próxima partida', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0); await expect(page.getByRole('heading', { name: 'Antes de começar' })).toBeVisible();
  await expect(page.locator('.placar-numeros b')).toHaveText(['0', '0']);
});

test('última vai à conferência; código só sai; encerramento pede acesso e compartilhamento cancela', async ({ page }) => {
  await entrarQuadra(page); await page.getByText('Cenários de término para avaliar a interface').click();
  await page.getByRole('button', { name: 'Exemplo: última até cinco' }).click();
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Pedro', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Conferência da pelada' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirmar com senha individual' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Sair do Modo Quadra', exact: true }).click();
  await page.getByRole('button', { name: 'Simular saída com código' }).click();
  await page.getByRole('button', { name: /Conferir o fim da pelada/ }).click();
  await page.getByRole('checkbox', { name: 'Conferi os exemplos do dia e quero simular o encerramento.' }).check();
  await page.getByRole('button', { name: 'Confirmar com senha individual' }).click(); await liberar(page);
  await expect(page.getByRole('heading', { name: 'Súmula final do dia' })).toBeVisible();
  await page.getByRole('button', { name: 'Compartilhar súmula', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Somente totais. Identificadores pessoais omitidos.');
  await page.getByRole('button', { name: 'PNG resumido', exact: true }).click();
  await expect(page.locator('.arquivo-previa')).toContainText('Revisão 01');
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Súmula final do dia' })).toBeVisible();
});

test('treze combinações de relatórios têm prévias e nenhum download real', async ({ page }) => {
  await destino(page, 'relatorios'); await liberar(page); let quantidade = 0;
  for (const nome of ['Súmula do dia', 'Rankings', 'Ficha de atleta', 'Presença e faltas', 'Resultados anuais', 'Mensalidades', 'Premiação oficial']) {
    await page.locator('.indicadores').getByRole('button', { name: nome, exact: true }).click();
    const formatos = await page.getByRole('combobox', { name: 'Formato', exact: true }).locator('option').allTextContents(); quantidade += formatos.length;
    for (const f of formatos) { await page.getByRole('combobox', { name: 'Formato', exact: true }).selectOption(f); await page.getByRole('button', { name: `Mostrar prévia de ${f}` }).click(); await expect(page.getByRole('heading', { name: 'Prévia do documento' })).toBeVisible(); }
  }
  expect(quantidade).toBe(13);
});

test('financeiro mostra total do exemplo, recusa divergência e conserva meses no conflito', async ({ page }) => {
  await destino(page, 'financeiro'); await liberar(page);
  await page.getByLabel('Selecionar Junho').check(); await page.getByLabel('Selecionar Julho').check();
  await page.getByRole('button', { name: 'Registrar pagamento', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('R$ 70,00');
  await page.getByLabel('Valor recebido (R$)').fill('60,00'); await page.getByRole('button', { name: 'Confirmar pagamento simulado' }).click();
  await expect(page.getByRole('alert')).toContainText('O valor difere');
  await page.getByRole('checkbox', { name: 'Simular mês já quitado por outro administrador.' }).check();
  await expect(page.getByRole('dialog')).toContainText('O lote inteiro foi recusado');
  await expect(page.getByRole('button', { name: 'Confirmar pagamento simulado' })).toBeDisabled();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click(); await expect(page.getByLabel('Selecionar Junho')).toBeChecked();
});

test('estados de demonstração são recuperáveis e reinício descarta os exemplos', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Testar cenários' }).click();
  for (const estado of ['carregando', 'vazio', 'erro', 'offline', 'pendente', 'recuperacao', 'conflito']) {
    await page.getByLabel('Cenário visual').selectOption(estado); await expect(page.locator('#conteudo')).not.toBeEmpty();
  }
  await page.getByLabel('Cenário visual').selectOption('normal'); await page.getByRole('button', { name: 'Reiniciar exemplos' }).click();
  await page.getByRole('button', { name: 'Reiniciar exemplos', exact: true }).last().click();
  await expect(page.locator('.placar-numeros b')).toHaveText(['2', '1']);
});

test('todos os destinos cabem em celular pequeno, grande, tablet e desktop', async ({ page }) => {
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const id of ['inicio', 'pelada', 'presencas', 'equipes', 'rankings', 'mais', 'atletas', 'historico', 'premiacao', 'galeria', 'financeiro', 'relatorios', 'configuracoes', 'nova', 'identidade']) {
      await destino(page, id); if (await page.getByRole('dialog').isVisible()) await liberar(page);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${id} em ${width}px`).toBe(true);
    }
  }
});

test('acessibilidade automática WCAG A/AA nos destinos principais', async ({ page }) => {
  for (const id of ['inicio', 'presencas', 'rankings', 'mais', 'financeiro', 'configuracoes']) {
    await destino(page, id); if (await page.getByRole('dialog').isVisible()) await liberar(page);
    const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(resultado.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), id).toEqual([]);
  }
});

test('a aplicação não chama serviços externos nem persiste dados', async ({ page }) => {
  const externos: string[] = []; page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4173/')) externos.push(r.url()); });
  await page.goto('/'); await page.getByRole('button', { name: 'Continuar partida', exact: true }).click();
  expect(externos).toEqual([]);
  expect(await page.evaluate(async () => ({ local: localStorage.length, sessao: sessionStorage.length, bases: (await indexedDB.databases()).length, sw: (await navigator.serviceWorker.getRegistrations()).length }))).toEqual({ local: 0, sessao: 0, bases: 0, sw: 0 });
});

test('link direto do Modo Quadra mantém isolamento e código de saída', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await destino(page, 'quadra');
  await expect(page.getByRole('heading', { name: 'Modo Quadra', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Navegação do celular' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Simular saída com código' })).toBeVisible();
});

test('ranking mantém pessoa e indicador juntos e mês vazio retira resultados', async ({ page }) => {
  await destino(page, 'rankings'); await liberar(page);
  await page.locator('.indicadores').getByRole('button', { name: 'Aproveitamento', exact: true }).click();
  await expect(page.locator('tbody tr').first()).toContainText('Lucas');
  await expect(page.locator('tbody tr').first()).toContainText('76,19%');
  await page.getByRole('button', { name: 'Mês', exact: true }).click();
  await page.getByRole('combobox', { name: 'Período', exact: true }).selectOption({ label: 'Fevereiro 2027 · sem dados' });
  await expect(page.locator('tbody tr')).toHaveCount(0);
  await expect(page.getByText('Sem dados neste período', { exact: true })).toBeVisible();
});

test('financeiro conserva seleção do atleta e competências independentes', async ({ page }) => {
  await destino(page, 'financeiro'); await liberar(page);
  await page.getByRole('combobox', { name: 'Atleta', exact: true }).selectOption('Lucas');
  await expect(page.getByLabel('Selecionar Junho')).toBeDisabled();
  await page.getByLabel('Selecionar Julho').check();
  await page.getByRole('button', { name: 'Registrar pagamento', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Atleta: Lucas');
  await page.getByRole('button', { name: 'Confirmar pagamento simulado' }).click();
  await page.getByRole('combobox', { name: 'Atleta', exact: true }).selectOption('Pedro');
  await expect(page.getByLabel('Selecionar Julho')).toBeEnabled();
});

test('decisão de poucos jogos pertence ao atleta avaliado', async ({ page }) => {
  await destino(page, 'premiacao'); await liberar(page);
  await page.getByRole('button', { name: /Melhor goleiro/ }).click();
  await page.locator('tbody tr').filter({ hasText: 'Henrique' }).getByRole('button', { name: 'Registrar decisão' }).click();
  await page.getByRole('combobox', { name: 'Decisão', exact: true }).selectOption('Autorizar premiação');
  await page.getByLabel('Justificativa individual').fill('Amostra conferida no exemplo.');
  await page.getByRole('button', { name: 'Salvar exemplo', exact: true }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'Henrique' })).toContainText('Autorizar premiação');
  await page.getByRole('button', { name: /Melhor jogador/ }).click();
  await expect(page.locator('tbody tr').filter({ hasText: 'Lucas' })).toContainText('Aguardando decisão');
});

test('nova pelada usa data e número informados no percurso de revisão', async ({ page }) => {
  await destino(page, 'nova'); await liberar(page);
  await page.getByLabel('Data real da pelada').fill('2027-02-07');
  await page.getByLabel('Número na temporada').fill('6');
  await page.getByRole('checkbox', { name: /Conferi o aviso de demonstração/ }).check();
  await page.getByRole('button', { name: 'Preparar presenças', exact: true }).click();
  await expect(page.locator('.titulo-pagina')).toContainText('Pelada #06');
  await expect(page.locator('.titulo-pagina')).toContainText('7 de fevereiro de 2027');
});

test('duração confirmada muda a exibição inicial do relógio ilustrativo', async ({ page }) => {
  await entrarQuadra(page); await page.getByRole('button', { name: 'Encerrar partida', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Encerrar partida', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Conferi quem sai, quem entra e a ordem dos goleiros.' }).check();
  await page.getByRole('button', { name: 'Iniciar próxima partida', exact: true }).click();
  await page.getByLabel('Duração deste exemplo (minutos)').fill('8');
  await page.getByRole('checkbox', { name: 'Confirmo a duração somente para este exemplo.' }).check();
  await page.getByRole('button', { name: 'Iniciar partida', exact: true }).click();
  await expect(page.locator('.relogio')).toHaveText('08:00');
});

test('prévia do relatório acompanha ano período e atleta selecionados', async ({ page }) => {
  await destino(page, 'relatorios'); await liberar(page);
  await page.locator('.indicadores').getByRole('button', { name: 'Ficha de atleta', exact: true }).click();
  await page.getByRole('combobox', { name: 'Temporada', exact: true }).selectOption({ label: '2026 · histórico opcional' });
  await page.getByRole('combobox', { name: 'Período', exact: true }).selectOption('Ano completo');
  await page.getByRole('combobox', { name: 'Atleta', exact: true }).selectOption('Lucas');
  await page.getByRole('button', { name: 'Mostrar prévia de PDF', exact: true }).click();
  await expect(page.locator('.arquivo-previa')).toContainText('2026');
  await expect(page.locator('.arquivo-previa')).toContainText('Ano completo');
  await expect(page.locator('.arquivo-previa')).toContainText('Lucas');
});

test('indisponibilidade preserva presença e permite preparar e liberar novamente', async ({ page }) => {
  await destino(page, 'presencas'); const linha = page.locator('.linha-atleta').filter({ hasText: 'Bruno' });
  await linha.getByRole('button', { name: 'Retirar da disponibilidade' }).click();
  await expect(page.locator('.barra-presenca')).toContainText('15 presentes');
  await linha.getByRole('button', { name: 'Voltar a se preparar', exact: true }).click();
  await expect(linha).toContainText('Se preparando');
  await linha.getByRole('button', { name: 'Liberar', exact: true }).click();
  await expect(linha).toContainText('Na fila');
});

test('teclado mantém foco no diálogo e Escape permite voltar sem liberar a área', async ({ page }) => {
  await page.goto('/'); const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await pular.focus(); await page.keyboard.press('Enter'); await expect(page.locator('#conteudo')).toBeFocused();
  await page.getByRole('button', { name: 'Nova pelada', exact: true }).click();
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); expect(await page.getByRole('dialog').evaluate(d => d.contains(document.activeElement))).toBe(true); }
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Nova pelada', level: 1, exact: true })).toHaveCount(0);
});

test('perfil preserva o snapshot do atleta selecionado', async ({ page }) => {
  await destino(page, 'atletas'); await liberar(page);
  await page.locator('.nome-atleta').filter({ hasText: 'Caio' }).click(); await liberar(page);
  await expect(page.locator('.metricas-mes strong')).toHaveText(['45', '24', '64,44%']);
});

test('Ginásio de bairro usa fotos locais e placar grande sem esticar miniaturas', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await destino(page, 'quadra'); await page.reload();
    await expect(page.getByRole('heading', { name: 'Modo Quadra', level: 1, exact: true })).toBeVisible();
    await expect(page.locator('.placar .camisa img')).toHaveCount(2);
    await expect(page.locator('.placar .camisa img').first()).toHaveAttribute('src', '/uniformes/uniforme-azul.jpg');
    await expect(page.locator('.placar .camisa img').last()).toHaveAttribute('src', '/uniformes/uniforme-amarelo.jpg');
    expect(await page.locator('.placar-numeros b').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(width === 390 ? 96 : 140);
    expect(await page.locator('.linha-lance .camisa').first().evaluate(el => el.getBoundingClientRect().width)).toBeLessThanOrEqual(48);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('Modo Quadra escuro e ficha de gol mantêm WCAG A/AA', async ({ page }) => {
  await destino(page, 'quadra');
  let resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(resultado.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
  await page.getByRole('button', { name: 'Gol Azul', exact: true }).click();
  resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(resultado.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
});
