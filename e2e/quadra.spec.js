import { expect, test } from '@playwright/test'

async function abrirSecao(page, nome) {
  const resumo = page.locator('summary').filter({ hasText: nome })
  if (await resumo.count() && await resumo.evaluate((elemento) => !elemento.parentElement.open)) {
    await resumo.click()
  }
}

async function abrirCenario(page, total) {
  await page.goto('/')
  await abrirSecao(page, /^Cenários de teste$/)
  await page.getByRole('button', { name: `${total} atletas`, exact: false }).click()
  await page.getByRole('button', { name: 'Sortear times' }).click()
}

async function preencherPlacar(page, azul, amarelo) {
  await page.getByRole('spinbutton', { name: 'Gols do Azul' }).fill(String(azul))
  await page.getByRole('spinbutton', { name: 'Gols do Amarelo' }).fill(String(amarelo))
}

async function checarLarguraEImagens(page) {
  await expect.poll(() => page.evaluate(() =>
    [...document.images].every((imagem) => imagem.complete && imagem.naturalWidth > 0),
  )).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize().width,
  )
}

const largurasETemas = [320, 360, 390, 430].flatMap((width) => [[width, false], [width, true]])

for (const [width, dark] of largurasETemas) {
  test(`9 presentes e troca pelo empate em ${width}px, tema ${dark ? 'escuro' : 'claro'}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 })
    const erros = []
    page.on('pageerror', (erro) => erros.push(erro.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') erros.push(msg.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 400) erros.push(`${response.status()} ${response.url()}`)
    })
    await page.goto('/')
    await expect(page.locator('input[type=checkbox]:checked')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Sortear times' })).toBeDisabled()
    if (dark) await page.getByRole('button', { name: 'Ativar tema escuro' }).click()
    await checarLarguraEImagens(page)
    await abrirSecao(page, /^Cenários de teste$/)
    await page.getByRole('button', { name: '9 atletas', exact: false }).click()
    const nomeLongo = 'Lucas de Almeida Ribeiro'
    await page.getByRole('checkbox', { name: 'Ícaro Tavares' }).uncheck()
    await page.getByRole('checkbox', { name: nomeLongo }).check()
    await page.getByRole('button', { name: 'Sortear times' }).click()
    await expect(page.getByRole('heading', { name: 'Azul', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Amarelo', exact: true })).toBeVisible()
    await expect(page.getByRole('list', { name: 'Fila de linha' }).getByRole('listitem')).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Sortear de novo' })).toBeEnabled()
    await abrirSecao(page, /^Escalações completas$/)
    await expect(page.getByText(nomeLongo, { exact: true })).toBeVisible()
    for (const camisa of ['linha-azul', 'linha-amarela', 'goleiro-roxo', 'goleiro-verde']) {
      await expect(page.locator(`.quadra img[src*="${camisa}"]`).first()).toBeVisible()
    }
    await checarLarguraEImagens(page)
    await page.getByRole('button', { name: 'Simular partida' }).click()
    await preencherPlacar(page, 1, 1)
    await expect(page.getByRole('button', { name: 'Calcular troca' })).toBeDisabled()
    await page.getByRole('checkbox', { name: 'Empate após a prorrogação' }).check()
    await page.getByRole('button', { name: 'Calcular troca' }).click()
    await expect(page.getByText('Empate após a prorrogação', { exact: true })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Entram' }).getByRole('listitem')).toHaveCount(1)
    await abrirSecao(page, /^Permanecem em quadra/)
    await expect(page.locator('.movimento').getByText(nomeLongo, { exact: true })).toBeVisible()
    await checarLarguraEImagens(page)
    await page.getByRole('button', { name: 'Iniciar próxima partida' }).click()
    await expect(page.getByRole('heading', { name: 'Partida 2' })).toBeVisible()
    expect(erros).toEqual([])
  })
}

test('registra dois atrasados e promove 4 × 4 para 5 × 5 na troca', async ({ page }) => {
  await abrirCenario(page, 8)
  await page.getByRole('button', { name: 'Simular partida' }).click()
  await page.getByText('Registrar atrasado', { exact: true }).click()
  const select = page.getByLabel('Atleta que chegou')
  await select.selectOption({ label: 'Ícaro Tavares (linha)' })
  await page.getByRole('button', { name: 'Marcar presença' }).click()
  await select.selectOption({ label: 'João Siqueira (linha)' })
  await page.getByRole('button', { name: 'Marcar presença' }).click()
  await expect(page.getByText('4 × 4', { exact: true })).toBeVisible()
  await preencherPlacar(page, 0, 2)
  await page.getByRole('button', { name: 'Calcular troca' }).click()
  await abrirSecao(page, /^Próximas escalações$/)
  await expect(page.getByText('5 × 5', { exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Entram' }).getByRole('listitem')).toHaveCount(2)
})

async function nomesEscalados(page, lado) {
  await abrirSecao(page, /^(Escalações completas|Próximas escalações)$/)
  return page.getByRole('list', { name: `Escalação do ${lado}` }).locator('strong').allTextContents()
}

async function ajustarEscalacao(page, sai, entra) {
  await page.getByText('Ajustar escalação', { exact: true }).click()
  await page.getByLabel('Selecionar quem sai').selectOption({ label: sai })
  await page.getByLabel('Selecionar quem entra').selectOption({ label: entra })
  await page.getByRole('button', { name: 'Aplicar ajuste' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Escalação ajustada' })).toBeVisible()
}

test('ajusta o sorteio escolhendo um titular e um reserva', async ({ page }) => {
  await abrirCenario(page, 13)
  const azul = await nomesEscalados(page, 'Azul')
  const amarelo = await nomesEscalados(page, 'Amarelo')
  const fila = page.getByRole('list', { name: 'Fila de linha' }).getByRole('listitem').locator('span')
  const [reserva, outroReserva] = await fila.allTextContents()
  const titular = azul[1]
  await ajustarEscalacao(page, `${titular} (Azul, linha)`, `${reserva} (reserva)`)
  expect(await nomesEscalados(page, 'Azul')).toEqual([azul[0], reserva, ...azul.slice(2)])
  await expect(fila).toHaveText([titular, outroReserva])
  expect(await nomesEscalados(page, 'Amarelo')).toEqual(amarelo)
})

test('mostra goleiros que trocam de função em Ficam, uma vez por atleta', async ({ page }) => {
  await page.goto('/')
  await abrirSecao(page, /^Cenários de teste$/)
  await page.getByRole('button', { name: /9 atletas/ }).click()
  await page.getByRole('checkbox', { name: 'Léo Marinho' }).check()
  await page.getByRole('button', { name: 'Sortear times' }).click()
  const [goleiroAzul] = await nomesEscalados(page, 'Azul')
  const goleiroNaLinha = await page.getByRole('listitem').filter({ hasText: 'Goleiro na linha' }).locator('strong').textContent()
  await page.getByRole('button', { name: 'Simular partida' }).click()
  await preencherPlacar(page, 0, 2)
  await page.getByRole('button', { name: 'Calcular troca' }).click()

  await expect(page.getByRole('region', { name: 'Entram' }).getByRole('listitem')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Saem' }).getByRole('listitem')).toHaveCount(0)
  await abrirSecao(page, /^Permanecem em quadra/)
  const ficam = page.getByRole('region', { name: 'Ficam' })
  await expect(ficam.getByRole('listitem')).toHaveCount(10)
  await expect(ficam.getByRole('listitem').filter({ hasText: goleiroAzul })).toContainText('gol do Azul → linha do Amarelo')
  await expect(ficam.getByRole('listitem').filter({ hasText: goleiroNaLinha })).toContainText('linha do Amarelo → gol do Azul')
})

test('indica a mudança de time em Ficam após um ajuste que mantém a função', async ({ page }) => {
  await abrirCenario(page, 10)
  const [, azul] = await nomesEscalados(page, 'Azul')
  const [, amarelo] = await nomesEscalados(page, 'Amarelo')
  await page.getByRole('button', { name: 'Simular partida' }).click()
  await preencherPlacar(page, 2, 0)
  await page.getByRole('button', { name: 'Calcular troca' }).click()
  await ajustarEscalacao(page, `${azul} (Azul, linha)`, `${amarelo} (Amarelo)`)

  await expect(page.getByRole('region', { name: 'Entram' }).getByRole('listitem')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Saem' }).getByRole('listitem')).toHaveCount(0)
  await abrirSecao(page, /^Permanecem em quadra/)
  const ficam = page.getByRole('region', { name: 'Ficam' })
  await expect(ficam.getByRole('listitem').filter({ hasText: azul })).toContainText('linha do Azul → linha do Amarelo')
  await expect(ficam.getByRole('listitem').filter({ hasText: amarelo })).toContainText('linha do Amarelo → linha do Azul')
  await abrirSecao(page, /^Fila de espera$/)
  await expect(page.getByText('Fila vazia.', { exact: true })).toHaveCount(2)
})

for (const empate of [false, true]) {
  test(`reedita ${empate ? 'o empate' : 'a vitória'} e recupera a troca com os ajustes`, async ({ page }) => {
    await abrirCenario(page, 9)
    const [golAzul] = await nomesEscalados(page, 'Azul')
    const [golAmarelo] = await nomesEscalados(page, 'Amarelo')
    await page.getByRole('button', { name: 'Simular partida' }).click()
    await preencherPlacar(page, 2, empate ? 2 : 0)
    if (empate) await page.getByRole('checkbox', { name: 'Empate após a prorrogação' }).check()
    await page.evaluate(() => { Math.random = () => 0 })
    await page.getByRole('button', { name: 'Calcular troca' }).click()
    const sorteioAzul = page.getByText('O Azul foi sorteado', { exact: false })
    if (empate) await expect(sorteioAzul).toBeVisible()
    await ajustarEscalacao(page, `${golAzul} (Azul, gol)`, `${golAmarelo} (Amarelo)`)
    const azulAjustado = await nomesEscalados(page, 'Azul')
    const amareloAjustado = await nomesEscalados(page, 'Amarelo')
    await abrirSecao(page, /^Fila de espera$/)
    const fila = page.getByRole('list', { name: 'Fila de linha' })
    const reservaAposTroca = await fila.getByRole('listitem').textContent()
    expect(azulAjustado[0]).toBe(golAmarelo)

    await page.getByRole('button', { name: 'Editar placar' }).click()
    await page.evaluate(() => { Math.random = () => 0.99 })
    await page.getByRole('button', { name: 'Calcular troca' }).click()
    if (empate) await expect(sorteioAzul).toBeVisible({ timeout: 1200 })
    expect(await nomesEscalados(page, 'Azul')).toEqual(azulAjustado)
    expect(await nomesEscalados(page, 'Amarelo')).toEqual(amareloAjustado)
    await abrirSecao(page, /^Fila de espera$/)
    await expect(fila).toHaveText(reservaAposTroca)

    await page.getByRole('button', { name: 'Editar placar' }).click()
    await preencherPlacar(page, 3, empate ? 3 : 1)
    if (empate) await page.getByRole('checkbox', { name: 'Empate após a prorrogação' }).check()
    await page.getByRole('button', { name: 'Calcular troca' }).click()
    await expect(page.getByRole('region', { name: 'Resultado da partida 1' }).getByText('3', { exact: true }).first()).toBeVisible()
    expect(await nomesEscalados(page, 'Azul')).toEqual(azulAjustado)
    expect(await nomesEscalados(page, 'Amarelo')).toEqual(amareloAjustado)

    await page.getByRole('button', { name: 'Editar placar' }).click()
    await preencherPlacar(page, 0, 1)
    await page.getByRole('button', { name: 'Calcular troca' }).click()
    await expect(page.getByText('Vitória do Amarelo')).toBeVisible()
    await expect(page.getByRole('region', { name: 'Saem' }).getByRole('listitem')).toContainText('Azul')
    expect((await nomesEscalados(page, 'Azul'))[0]).toBe(golAzul)
  })
}

for (const total of [2, 3, 4]) {
  test(`mantém ${total} goleiros atrasados na fila até o fim do 4 × 4 e põe os dois primeiros no gol`, async ({ page }) => {
    await page.goto('/')
    await abrirSecao(page, /^Cenários de teste$/)
    await page.getByRole('button', { name: /10 atletas/ }).click()
    for (const goleiro of ['André Valença', 'Caetano Luz']) {
      await page.getByRole('checkbox', { name: goleiro }).uncheck()
    }
    await page.getByRole('button', { name: 'Sortear times' }).click()
    await page.getByRole('button', { name: 'Simular partida' }).click()
    await page.getByText('Registrar atrasado', { exact: true }).click()
    const goleiros = ['André Valença', 'Caetano Luz', 'Léo Marinho', 'Nicolas Duarte'].slice(0, total)
    for (const goleiro of goleiros) {
      await page.getByLabel('Atleta que chegou').selectOption({ label: `${goleiro} (goleiro)` })
      await page.getByRole('button', { name: 'Marcar presença' }).click()
    }
    const fila = page.getByRole('list', { name: 'Fila de goleiros' }).getByRole('listitem')
    await expect(page.getByText('4 × 4', { exact: true })).toBeVisible()
    await expect(page.getByText('Gol improvisado', { exact: false })).toHaveCount(2)
    await expect(fila).toHaveText(goleiros)

    await preencherPlacar(page, 2, 0)
    await page.getByRole('button', { name: 'Calcular troca' }).click()
    await abrirSecao(page, /^Próximas escalações$/)
    await expect(page.getByText('5 × 5', { exact: true })).toBeVisible()
    const azul = await nomesEscalados(page, 'Azul')
    const amarelo = await nomesEscalados(page, 'Amarelo')
    expect([azul[0], amarelo[0]]).toEqual(goleiros.slice(0, 2))
    expect(new Set([...azul, ...amarelo]).size).toBe(10)
    await abrirSecao(page, /^Fila de espera$/)
    if (total === 2) await expect(page.getByText('Fila vazia.', { exact: true })).toHaveCount(2)
    else await expect(fila).toHaveText(goleiros.slice(2))
  })
}

test('repõe o gol improvisado quando chegam dois goleiros e o goleiro de ofício perde', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await page.goto('/')
  await abrirSecao(page, /^Cenários de teste$/)
  await page.getByRole('button', { name: /10 atletas/ }).click()
  await page.getByRole('checkbox', { name: 'Caetano Luz' }).uncheck()
  await page.getByRole('button', { name: 'Sortear times' }).click()
  await page.getByRole('button', { name: 'Simular partida' }).click()
  await page.getByText('Registrar atrasado', { exact: true }).click()
  for (const goleiro of ['Caetano Luz', 'Léo Marinho']) {
    await page.getByLabel('Atleta que chegou').selectOption({ label: `${goleiro} (goleiro)` })
    await page.getByRole('button', { name: 'Marcar presença' }).click()
  }
  await expect(page.getByText('Gol improvisado', { exact: false })).toHaveCount(1)
  await preencherPlacar(page, 0, 2)
  await page.getByRole('button', { name: 'Calcular troca' }).click()
  await abrirSecao(page, /^Próximas escalações$/)
  await expect(page.getByText('5 × 5', { exact: true })).toBeVisible()
  await expect(page.getByText('Gol improvisado', { exact: false })).toHaveCount(0)
  await expect(page.getByText('Goleiro na linha', { exact: true })).toHaveCount(0)
  await abrirSecao(page, /^Fila de espera$/)
  await expect(page.getByRole('list', { name: 'Fila de goleiros' }).getByRole('listitem')).toHaveCount(1)
})

test('o atrasado de linha libera o goleiro que completava o 5 × 5', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('/')
  await abrirSecao(page, /^Cenários de teste$/)
  await page.getByRole('button', { name: /9 atletas/ }).click()
  await page.getByRole('checkbox', { name: 'Léo Marinho' }).check()
  await page.getByRole('button', { name: 'Sortear times' }).click()
  await page.getByRole('button', { name: 'Simular partida' }).click()
  await expect(page.getByText('Goleiro na linha', { exact: true })).toBeVisible()
  await page.getByText('Registrar atrasado', { exact: true }).click()
  await page.getByLabel('Atleta que chegou').selectOption({ label: 'João Siqueira (linha)' })
  await page.getByRole('button', { name: 'Marcar presença' }).click()
  await preencherPlacar(page, 0, 2)
  await page.getByRole('button', { name: 'Calcular troca' }).click()
  const azul = await nomesEscalados(page, 'Azul')
  const amarelo = await nomesEscalados(page, 'Amarelo')
  expect(azul).toHaveLength(5)
  expect(amarelo).toHaveLength(5)
  expect(amarelo.slice(1)).toContain('João Siqueira')
  await expect(page.getByText('Goleiro na linha', { exact: true })).toHaveCount(0)
  await abrirSecao(page, /^Fila de espera$/)
  await expect(page.getByRole('list', { name: 'Fila de linha' })).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'Fila de goleiros' }).getByRole('listitem')).toHaveCount(1)
})

test('dez presentes montam dois times de cinco sem reservas', async ({ page }) => {
  await abrirCenario(page, 10)
  await abrirSecao(page, /^Escalações completas$/)
  for (const lado of ['Azul', 'Amarelo']) {
    await expect(page.getByRole('list', { name: `Escalação do ${lado}` }).getByRole('listitem')).toHaveCount(5)
  }
  await expect(page.getByText('Fila vazia.', { exact: true })).toHaveCount(2)
})

test('a próxima troca usa as duas filas ordenadas pelo operador', async ({ page }) => {
  await abrirCenario(page, 14)
  const filaLinha = page.getByRole('list', { name: 'Fila de linha' }).getByRole('listitem').locator('span')
  const filaGol = page.getByRole('list', { name: 'Fila de goleiros' }).getByRole('listitem')
  const [linha1, linha2] = await filaLinha.allTextContents()
  const [gol1, gol2] = await filaGol.allTextContents()
  await page.getByRole('button', { name: `Subir ${linha2} na fila` }).click()
  await abrirSecao(page, /^Ordem do rodízio de goleiros$/)
  await page.getByRole('button', { name: `Subir ${gol2} na fila` }).click()
  await expect(filaLinha).toHaveText([linha2, linha1])
  await expect(filaGol).toHaveText([gol2, gol1])

  await page.getByRole('button', { name: 'Simular partida' }).click()
  await preencherPlacar(page, 0, 2)
  await page.getByRole('button', { name: 'Calcular troca' }).click()
  const [gol, ...linha] = await nomesEscalados(page, 'Azul')
  expect(gol).toBe(gol2)
  expect(linha.filter((nome) => [linha1, linha2].includes(nome))).toEqual([linha2, linha1])
})

for (const total of [13, 14]) {
  test(`percorre a ordem de rodízio com ${total === 13 ? 3 : 4} goleiros`, async ({ page }) => {
    await abrirCenario(page, total)
    const duplas = async () => {
      await abrirSecao(page, /^(Escalações completas|Próximas escalações)$/)
      const nomes = await Promise.all(['Azul', 'Amarelo'].map((lado) => page
        .getByRole('list', { name: `Escalação do ${lado}` }).getByRole('listitem').first().locator('strong').textContent()))
      return nomes
    }
    const [a, b] = await duplas()
    const [c, d] = await page.getByRole('list', { name: 'Fila de goleiros' }).getByRole('listitem').allTextContents()
    const esperadas = d ? [[b, c], [c, d], [d, a], [a, b]] : [[b, c], [c, a], [a, b]]

    await page.getByRole('button', { name: 'Simular partida' }).click()
    for (const rodada of esperadas) {
      await preencherPlacar(page, 0, 1)
      await page.getByRole('button', { name: 'Calcular troca' }).click()
      expect((await duplas()).sort()).toEqual(rodada.sort())
      await page.getByRole('button', { name: 'Iniciar próxima partida' }).click()
    }
  })
}
