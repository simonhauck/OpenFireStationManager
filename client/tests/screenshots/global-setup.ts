import { request } from "@playwright/test"
import { saveSession } from "../api/session"
import { API_URL, AUTH_FILES, CLIENT_URL } from "./environment"
import { seedStation } from "./station"

export default async function globalSetup() {
  const api = await request.newContext({ baseURL: API_URL })
  const station = await seedStation(api)
  await api.dispose()
  // The environment is the way to hand values from here to the workers.
  process.env.SCREENSHOT_STATION = JSON.stringify(station)

  const person = { firstName: "Jana", lastName: "Brandt" }
  await saveSession(API_URL, CLIENT_URL, {
    ...person,
    username: "jbrandt",
    roles: ["ADMIN"],
    authFile: AUTH_FILES.admin,
  })
  await saveSession(API_URL, CLIENT_URL, {
    ...person,
    username: "jbrandt-user",
    roles: [],
    authFile: AUTH_FILES.user,
  })
}
