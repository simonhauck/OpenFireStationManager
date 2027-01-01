import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { request } from "@playwright/test"

export interface Persona {
  username: string
  firstName: string
  lastName: string
  roles: string[]
  authFile: string
}

/** Signs a persona in without the login page and saves the session for `storageState`. */
export async function saveSession(
  apiUrl: string,
  clientUrl: string,
  persona: Persona,
) {
  // A shared context would send the previous persona's cookie along.
  const apiContext = await request.newContext()
  const response = await apiContext.post(`${apiUrl}/api/test/session`, {
    data: {
      username: persona.username,
      firstName: persona.firstName,
      lastName: persona.lastName,
      roles: persona.roles,
    },
  })

  if (!response.ok()) {
    throw new Error(
      `Failed to create test session for ${persona.username}: ${response.status()} ${await response.text()}`,
    )
  }

  const sessionCookie = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === "set-cookie")
    .map((header) => header.value)
    .find((value) => value.startsWith("OFSM_AUTH="))

  if (!sessionCookie) {
    throw new Error(`No OFSM_AUTH cookie returned for ${persona.username}`)
  }

  const cookieValue = sessionCookie.split(";")[0].slice("OFSM_AUTH=".length)

  const storageState = {
    cookies: [
      {
        name: "OFSM_AUTH",
        value: cookieValue,
        domain: new URL(clientUrl).hostname,
        path: "/",
        expires: -1,
        httpOnly: true,
        secure: true,
        sameSite: "Lax" as const,
      },
    ],
    origins: [],
  }

  mkdirSync(path.dirname(persona.authFile), { recursive: true })
  writeFileSync(persona.authFile, JSON.stringify(storageState, null, 2))
  await apiContext.dispose()
}
