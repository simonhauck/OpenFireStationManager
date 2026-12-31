import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Link } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { useStock } from "@lab/shared/useStock"
import { Empty, Page, PageTitle, SectionTitle } from "@lab/variants/c/parts"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"
import { meQuery } from "#/api/auth.queries"

const RETURNS = [
  {
    title: "Klamotten in die Wäsche geben",
    description: "Getragene Kleidung in den Wäschekorb legen.",
    href: "/pool-clothing/return?returnTarget=WAESCHE",
  },
  {
    title: "Klamotten zurück in den Pool geben",
    description: "Saubere Kleidung zurück in den Pool legen.",
    href: "/pool-clothing/return?returnTarget=POOL",
  },
]

// Descriptions as on the production dashboard
const AREAS = [
  {
    title: "Pool Klamotten",
    description: "Klamotten im Pool einsehen, ausgeben und zurückgeben.",
    href: "/pool-clothing",
  },
  {
    title: "Klamotten Management",
    description: "Schutzkleidungstypen, Standorte und Bestände verwalten.",
    href: "/clothing-management",
  },
  {
    title: "Mitglieder",
    description: "Personen der Feuerwehr verwalten.",
    href: "/members",
  },
  {
    title: "Nutzer Management",
    description: "Feuerwehr-Konten anlegen, bearbeiten und Rollen vergeben.",
    href: "/user-management",
  },
  {
    title: "Admin Einstellungen",
    description: "Anwendungsweite Konfiguration und Datenschutzerklärung.",
    href: "/admin/settings",
  },
]

function Figure({ value }: { value: number }) {
  return (
    <span className="tabular-nums text-(--color-text-accent)">{value}</span>
  )
}

export function Dashboard() {
  const { data: me } = useQuery(meQuery())
  const name = me?.user?.firstName ?? me?.user?.username
  const stock = useStock()
  const isEmpty = !stock.isLoading && stock.totals.all === 0
  const { pool, laundry } = stock.totals

  // PROPOSAL: sizes of which no piece is left in any pool.
  const missing = stock.poolTotals
    .map((type) => ({
      ...type,
      gone: type.sizes.filter((s) => s.count === 0).map((s) => s.size),
    }))
    .filter((type) => type.gone.length > 0)

  return (
    <Page>
      <PageTitle title={name ? `Willkommen, ${name}` : "Willkommen"} />

      {stock.isError && (
        <div className="mt-6">
          <Banner
            status="error"
            title="Übersicht konnte nicht geladen werden."
          />
        </div>
      )}

      {/* PROPOSAL: the station's state in one sentence */}
      {stock.isLoading ? (
        <div className="mt-4">
          <Skeleton width="80%" height={32} />
        </div>
      ) : (
        !isEmpty && (
          <p className="mt-3 max-w-[36rem] text-xl leading-snug text-balance md:text-2xl">
            Im Pool {pool === 1 ? "liegt" : "liegen"} <Figure value={pool} />{" "}
            {pool === 1 ? "Teil" : "Teile"}, <Figure value={laundry} />{" "}
            {laundry === 1 ? "ist" : "sind"} in der Wäsche.
          </p>
        )
      )}

      {isEmpty && (
        <div className="mt-8">
          <Empty
            title="Noch keine Kleidung erfasst"
            description="Lege Kleidungsstücke an, dann siehst du hier den Bestand."
            action={
              <Button
                label="Neues Kleidungsstück"
                href="/clothing-management/items/new"
              />
            }
          />
        </div>
      )}

      {/* PROPOSAL: the three everyday actions on the start page */}
      <div className="mt-8 border-y border-border md:mt-12">
        <List hasDividers edge="flush">
          <ListItem
            label={
              <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <Text as="p" display="block" size="xl" weight="medium">
                    Klamotten tauschen
                  </Text>
                  <Text
                    as="p"
                    display="block"
                    color="secondary"
                    textWrap="pretty"
                  >
                    Frische Kleidung nehmen, getragene abgeben.
                  </Text>
                </div>
                <div className="shrink-0">
                  <Button
                    label="Tausch starten"
                    variant="primary"
                    size="lg"
                    href="/pool-clothing/checkout"
                  />
                </div>
              </div>
            }
          />
          {RETURNS.map((action) => (
            <ListItem
              key={action.href}
              href={action.href}
              label={
                <div className="py-3">
                  <Text
                    as="p"
                    display="block"
                    size="xl"
                    weight="medium"
                    textWrap="balance"
                  >
                    {action.title}
                  </Text>
                  <Text
                    as="p"
                    display="block"
                    color="secondary"
                    textWrap="pretty"
                  >
                    {action.description}
                  </Text>
                </div>
              }
              endContent={
                <ArrowRight
                  className="size-5 text-(--color-icon-accent)"
                  aria-hidden="true"
                />
              }
            />
          ))}
        </List>
      </div>

      {!isEmpty && !stock.isLoading && (
        <section className="mt-12 md:mt-16">
          <SectionTitle>Was gerade fehlt</SectionTitle>
          <Text as="p" display="block" color="secondary">
            Größen, von denen kein Teil im Pool liegt.
          </Text>
          {missing.length === 0 ? (
            <p className="mt-4">Im Pool ist jede Größe vorhanden.</p>
          ) : (
            <dl className="mt-4 border-t border-border">
              {missing.map((type) => (
                <div
                  key={type.typeId}
                  className="grid gap-x-8 border-b border-border py-3 sm:grid-cols-[20rem_minmax(0,1fr)]"
                >
                  <dt className="text-(--color-text-secondary)">
                    {type.typeName}
                  </dt>
                  <dd className="font-medium tabular-nums">
                    {type.gone.join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}

      <section className="mt-12 md:mt-16">
        <SectionTitle>Verwalten</SectionTitle>
        <ul className="mt-4 grid gap-x-12 border-t border-border sm:grid-cols-2">
          {AREAS.map((area) => (
            <li key={area.href} className="border-b border-border py-4">
              <Link
                href={area.href}
                size="lg"
                weight="medium"
                color="primary"
                className="inline-flex min-h-11 items-center sm:min-h-0"
              >
                {area.title}
              </Link>
              <Text as="p" display="block" type="supporting" textWrap="pretty">
                {area.description}
              </Text>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
