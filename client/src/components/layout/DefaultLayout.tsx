import { AppShell } from "@astryxdesign/core/AppShell"
import { useLocation } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { useCurrentUser } from "#/api/useCurrentUser"
import RenderIf from "#/components/base/RenderIf"
import { useIsPhone } from "#/components/base/useIsPhone"
import ErrorBoundary from "#/components/ErrorBoundary"
import Footer from "#/components/Footer"
import { cn } from "#/lib/utils"
import BottomBar from "./BottomBar"
import { FocusModeProvider, useIsFocusMode } from "./FocusModeContext"
import { destinationOf, managementLinksFor } from "./navigation"
import TopBar from "./TopBar"

interface DefaultLayoutProps {
  children: ReactNode
}

export default function DefaultLayout({ children }: DefaultLayoutProps) {
  return (
    <FocusModeProvider>
      <LayoutFrame>{children}</LayoutFrame>
    </FocusModeProvider>
  )
}

function LayoutFrame({ children }: DefaultLayoutProps) {
  const { pathname } = useLocation()
  const { isAuthenticated, roles } = useCurrentUser()
  const isFocusMode = useIsFocusMode()
  const isPhone = useIsPhone()

  const current = destinationOf(pathname)
  const managementLinks = managementLinksFor(roles)
  const hasBottomBar = isPhone && isAuthenticated && !isFocusMode

  return (
    <AppShell
      variant="wash"
      height="auto"
      contentPadding={0}
      mobileNav={false}
      topNav={
        isFocusMode ? undefined : (
          <TopBar
            isAuthenticated={isAuthenticated}
            hasDestinations={isAuthenticated && !isPhone}
            current={current}
            managementLinks={managementLinks}
          />
        )
      }
    >
      <div
        className={cn(
          "flex flex-col",
          !isFocusMode && "min-h-[calc(100dvh-4rem)]",
        )}
      >
        <div className="flex-1">
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
        <RenderIf when={!isFocusMode}>
          <div className={cn(hasBottomBar && "pb-20")}>
            <Footer />
          </div>
        </RenderIf>
        <RenderIf when={hasBottomBar}>
          <BottomBar
            key={pathname}
            current={current}
            managementLinks={managementLinks}
          />
        </RenderIf>
      </div>
    </AppShell>
  )
}
