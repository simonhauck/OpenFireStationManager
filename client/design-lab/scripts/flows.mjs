/**
 * Walks a flow through every step with a screenshot each. Variants expose the
 * same accessible names as production, so one script drives all of them; the
 * locators accept the wording differences the variants are allowed to have.
 */
export async function walkFlow({ page, frame, variant, screen, shot }) {
  const scan = async (times) => {
    for (let i = 0; i < times; i++) {
      await page.locator(".lab-scan").click()
      await page.waitForTimeout(350)
    }
  }
  const button = (name) => frame.getByRole("button", { name }).first()
  const next = async () => {
    await button(/^Weiter/).click()
    await page.waitForTimeout(400)
  }
  const pickTarget = async (name) => {
    await frame
      .getByRole("button", { name })
      .or(frame.getByRole("radio", { name }))
      .first()
      .click({ force: true })
    await page.waitForTimeout(400)
  }
  const pickLocker = async () => {
    await button(/Spind auswählen/).click()
    await frame.getByPlaceholder("Spind suchen...").fill("Spind 07")
    await page.waitForTimeout(250)
    await frame
      .getByRole("option", { name: /Spind 07/ })
      .first()
      .click()
    await page.waitForTimeout(500)
  }

  await shot("-1")
  if (screen === "checkout") {
    await pickLocker()
    await shot("-2-leer")
    await scan(3)
    await shot("-2-erfasst")
    if (variant === "b") {
      await pickTarget(/Wäschekorb Einsatzkleidung/)
      await shot("-3-bereit")
    } else {
      await next()
      await shot("-3")
      await pickTarget(/Wäschekorb Einsatzkleidung/)
      if (
        await button(/^Weiter/)
          .isVisible()
          .catch(() => false)
      )
        await next()
      await shot("-4")
    }
  } else {
    await scan(3)
    await shot("-1-erfasst")
    const target =
      screen === "return-pool"
        ? /Pool Gerätehaus Mitte/
        : /Wäschekorb Einsatzkleidung/
    if (variant === "b") {
      await pickTarget(target)
      await shot("-2-bereit")
    } else {
      await next()
      await shot("-2")
      await pickTarget(target)
      if (
        await button(/^Weiter/)
          .isVisible()
          .catch(() => false)
      )
        await next()
      await shot("-3")
    }
  }
  await button(/^Bestätigen|abschließen$/).click()
  await frame.getByText("Vorgang abgeschlossen").first().waitFor()
  await page.waitForTimeout(300)
  await shot("-fertig")
}
