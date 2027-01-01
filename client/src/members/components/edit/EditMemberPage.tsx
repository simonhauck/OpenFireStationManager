import { useParams } from "@tanstack/react-router"
import ErrorState from "#/components/base/ErrorState"
import LoadingIndicator from "#/components/base/LoadingIndicator"
import PageFrame from "#/components/base/PageFrame"
import RoleGuard from "#/components/base/RoleGuard"
import MemberForm from "#/members/components/shared/MemberForm"
import { useMemberById } from "#/members/service/memberQueries"

export default function EditMemberPage() {
  return (
    <RoleGuard allowedRoles={["KLEIDERWART"]}>
      <EditMemberPageContent />
    </RoleGuard>
  )
}

function EditMemberPageContent() {
  const { memberId } = useParams({
    from: "/_authenticated/members/$memberId/edit",
  })
  const numericMemberId = Number(memberId)
  const { data: member, isLoading, isError } = useMemberById(numericMemberId)

  if (!Number.isFinite(numericMemberId)) {
    return (
      <PageFrame>
        <ErrorState message="Ungültige Mitglied-ID." />
      </PageFrame>
    )
  }

  if (isLoading) {
    return (
      <PageFrame>
        <LoadingIndicator label="Mitglied wird geladen..." />
      </PageFrame>
    )
  }

  if (isError || !member) {
    return (
      <PageFrame>
        <ErrorState message="Mitglied konnte nicht geladen werden." />
      </PageFrame>
    )
  }

  return <MemberForm existingMember={member} />
}
