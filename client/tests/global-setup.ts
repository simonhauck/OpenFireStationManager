import { randomUUID } from "node:crypto"
import path from "node:path"
import { type Persona, saveSession } from "./api/session"
import { backupDatabase } from "./db-backup.js"

const BASE_URL = "http://localhost:8080"
const CLIENT_URL = "http://localhost:3000"

export default async function globalSetup() {
  // ── DB backup ─────────────────────────────────────────────────────────────
  // Dump the current database state before any test data is written so that
  // global-teardown can restore it afterwards, keeping the DB clean.
  backupDatabase()

  const runId = randomUUID().slice(0, 8)

  const personas: Persona[] = [
    {
      username: `test-admin-${runId}`,
      firstName: "Test",
      lastName: "Admin",
      roles: ["ADMIN"],
      authFile: path.join(process.cwd(), "playwright/.auth/admin.json"),
    },
    {
      username: `test-kleiderwart-${runId}`,
      firstName: "Test",
      lastName: "Kleiderwart",
      roles: ["KLEIDERWART"],
      authFile: path.join(process.cwd(), "playwright/.auth/kleiderwart.json"),
    },
    {
      username: `test-user-${runId}`,
      firstName: "Test",
      lastName: "User",
      roles: [],
      authFile: path.join(process.cwd(), "playwright/.auth/user.json"),
    },
  ]

  for (const persona of personas) {
    await saveSession(BASE_URL, CLIENT_URL, persona)
  }
}
