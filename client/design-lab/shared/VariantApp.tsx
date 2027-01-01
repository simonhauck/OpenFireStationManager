import { InternationalizationProvider } from "@astryxdesign/core/i18n"
import { LayerProvider } from "@astryxdesign/core/Layer"
import { LinkProvider } from "@astryxdesign/core/Link"
import deDE from "@astryxdesign/core/locales/de-DE.generated.js"
import { useToast } from "@astryxdesign/core/Toast"
import { Theme } from "@astryxdesign/core/theme"
import {
  labNavigate,
  setOutOfScopeHandler,
  useLabState,
} from "@lab/frame/labStore"
import { FlowProvider } from "@lab/shared/flows"
import { laufzettelTheme } from "@lab/themes/laufzettel"
import { leitstandTheme } from "@lab/themes/leitstand"
import { schalterTheme } from "@lab/themes/schalter"
import { schalterRotTheme } from "@lab/themes/schalterRot"
import VariantA from "@lab/variants/a"
import VariantB from "@lab/variants/b"
import VariantC from "@lab/variants/c"
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type ComponentProps, useEffect } from "react"

const VARIANT_SETUP = {
  a: { theme: schalterTheme, Component: VariantA },
  /** Same screens as A, other colours. */
  rot: { theme: schalterRotTheme, Component: VariantA },
  b: { theme: leitstandTheme, Component: VariantB },
  c: { theme: laufzettelTheme, Component: VariantC },
}

/** Stands in for the router link: same hrefs as production, lab navigation. */
function LabLink({ href, onClick, ...rest }: ComponentProps<"a">) {
  return (
    <a
      {...rest}
      href={href}
      onClick={(event) => {
        onClick?.(event)
        event.preventDefault()
        if (href) labNavigate(href)
      }}
    />
  )
}

function OutOfScopeToast() {
  const showToast = useToast()
  useEffect(() => {
    setOutOfScopeHandler(() =>
      showToast({
        body: "Diese Seite ist nicht Teil des Design-Labs.",
        type: "info",
        isAutoHide: true,
      }),
    )
  }, [showToast])
  return null
}

export function VariantApp({ queryClient }: { queryClient: QueryClient }) {
  const { variant, screen, mode } = useLabState()
  const { theme, Component } =
    VARIANT_SETUP[variant === "current" ? "a" : variant]

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(mode)
    root.style.colorScheme = mode
  }, [mode])

  return (
    <QueryClientProvider client={queryClient}>
      <Theme theme={theme} mode={mode}>
        <InternationalizationProvider
          locale="de-DE"
          messages={{ "de-DE": deDE }}
        >
          <LinkProvider component={LabLink}>
            <LayerProvider>
              <OutOfScopeToast />
              <FlowProvider>
                <Component key={variant} screen={screen} />
              </FlowProvider>
            </LayerProvider>
          </LinkProvider>
        </InternationalizationProvider>
      </Theme>
    </QueryClientProvider>
  )
}
