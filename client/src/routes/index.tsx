import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { ShieldCheck, Shirt, Users } from "lucide-react"

import { meQuery } from "#/api/auth.queries"
import PageSection from "#/components/base/PageSection"
import Sheet from "#/components/base/Sheet"

export const Route = createFileRoute("/")({
  beforeLoad: async ({ context }) => {
    const data = await context.queryClient.ensureQueryData(meQuery())
    if (data.authenticated) {
      throw redirect({ to: "/dashboard" })
    }
  },
  component: App,
})

const HIGHLIGHTS = [
  {
    title: "Schutzkleidung",
    text: "Schutzkleidungstypen und Bestände zentral verwalten.",
    icon: Shirt,
  },
  {
    title: "Mitglieder",
    text: "Personen der Feuerwehr zentral pflegen.",
    icon: Users,
  },
  {
    title: "Zugriff nach Rolle",
    text: "Admin- und Nutzerrollen schützen sensible Arbeitsbereiche.",
    icon: ShieldCheck,
  },
]

function App() {
  return (
    <PageSection
      title="OpenFireStationManager"
      subtitle="OpenFireStationManager hilft Feuerwehrstationen dabei, Nutzer, Aufgaben und die tägliche Verwaltung sicher und zentral im Browser zu koordinieren."
      buttons={
        <Button
          label="Quellcode ansehen"
          href="https://github.com/simonhauck/OpenFireStationManager"
          target="_blank"
          rel="noopener noreferrer"
        />
      }
    >
      <Sheet>
        {HIGHLIGHTS.map(({ title, text, icon: HighlightIcon }) => (
          <div key={title} className="flex items-center gap-4 p-4 sm:p-6">
            <HighlightIcon className="size-9 shrink-0" aria-hidden="true" />
            <div className="flex min-w-0 flex-col">
              <Heading level={2}>{title}</Heading>
              <Text color="secondary">{text}</Text>
            </div>
          </div>
        ))}
      </Sheet>
    </PageSection>
  )
}
