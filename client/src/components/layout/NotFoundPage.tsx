import { Button } from "@astryxdesign/core/Button"
import PageSection from "#/components/base/PageSection"

export default function NotFoundPage() {
  return (
    <PageSection
      title="Seite nicht gefunden"
      subtitle="Diese Seite gibt es nicht oder nicht mehr."
    >
      <div>
        <Button label="Zur Startseite" variant="primary" size="lg" href="/" />
      </div>
    </PageSection>
  )
}
