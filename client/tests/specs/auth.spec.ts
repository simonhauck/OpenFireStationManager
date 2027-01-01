import { expect, type Page, test } from "@playwright/test"
import { KeycloakLoginPage } from "../pages/KeycloakLoginPage"
import { PoolKlamottenPage } from "../pages/PoolKlamottenPage"
import { UserMenu } from "../pages/UserMenu"

// These tests sign in at the local Keycloak instead of using the personas from global-setup.ts.

const KEYCLOAK_URL = /^http:\/\/localhost:8180\/realms\/ofsm\//
const LOGIN_PAGE = /^http:\/\/localhost:3000\/login(\?|$)/
const protectedRoute = "/pool-clothing/checkout"

async function signInAtKeycloak(page: Page, username = "admin") {
  const keycloak = new KeycloakLoginPage(page)
  await expect(page).toHaveURL(KEYCLOAK_URL)
  await keycloak.login(username, username)
}

test.describe("Auth", () => {
  test("signing in returns to the requested page without the login page in history", async ({
    page,
  }) => {
    const visited: string[] = []
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) visited.push(frame.url())
    })

    await page.goto(protectedRoute)
    await signInAtKeycloak(page)

    await expect(page).toHaveURL(/\/pool-clothing\/checkout$/)
    await expect(page.getByRole("button", { name: "Abbrechen" })).toBeVisible()
    const loginPageVisits = visited.filter((url) => LOGIN_PAGE.test(url))
    expect(loginPageVisits).toEqual([])
  })

  test("logout ends the provider session and returns to the start page", async ({
    page,
  }) => {
    await page.goto("/dashboard")
    await signInAtKeycloak(page)
    await expect(page).toHaveURL(/\/dashboard$/)

    await new UserMenu(page).logout()

    await expect(page).toHaveURL("http://localhost:3000/")
    await expect(new UserMenu(page).signInButton()).toBeVisible()

    await page.goto(protectedRoute)
    await expect(page).toHaveURL(KEYCLOAK_URL)
    await expect(new KeycloakLoginPage(page).usernameInput()).toBeVisible()
  })

  test("an expired session signs in again before the checkout wizard starts", async ({
    page,
    context,
  }) => {
    const overview = new PoolKlamottenPage(page)
    await overview.goto()
    await signInAtKeycloak(page)
    await expect(page).toHaveURL(/\/pool-clothing$/)
    await expect(overview.checkoutButton()).toBeVisible()

    // The Keycloak session stays valid.
    await context.clearCookies({ name: "OFSM_AUTH" })

    await overview.checkoutButton().click()

    await expect(page).toHaveURL(/\/pool-clothing\/checkout$/)
    await expect(page.getByRole("button", { name: "Abbrechen" })).toBeVisible()
  })

  test("signing in from the error page leads to the dashboard", async ({
    page,
  }) => {
    await page.goto("/login?error")
    await expect(page.getByText("Anmeldung fehlgeschlagen")).toBeVisible()

    await new UserMenu(page).signInButton().click()
    await signInAtKeycloak(page)
    await expect(page).toHaveURL(/\/dashboard$/)

    await page.goto("/login?error")
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test("the error page offers to sign in again", async ({ page }) => {
    await page.goto("/login?error")

    await page.getByRole("link", { name: "Erneut anmelden" }).click()
    await signInAtKeycloak(page)

    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test("a user without a role gets basic access only", async ({ page }) => {
    await page.goto("/dashboard")
    await signInAtKeycloak(page, "user")

    const main = page.getByRole("main")
    await expect(main.getByText("Klamotten tauschen")).toBeVisible()
    const navigation = page.getByRole("navigation", { name: "Hauptnavigation" })
    await expect(navigation.getByText("Pool", { exact: true })).toBeVisible()
    await expect(navigation.getByText("Kleidung", { exact: true })).toBeHidden()

    await page.goto(protectedRoute)
    await expect(page).toHaveURL(new RegExp(`${protectedRoute}$`))
  })
})
