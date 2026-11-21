/**
 * GoFlexa logo (icon + wordmark).
 *
 * `auto` swaps between the black-wordmark and white-wordmark artwork with the
 * theme. Use `light`/`dark` to force one when the surrounding background is
 * fixed regardless of theme.
 */
export const LOGO_LIGHT_SRC = "/assets/goflexa-logo-light.png" // black wordmark, for light backgrounds
export const LOGO_DARK_SRC = "/assets/goflexa-logo-dark.png" // white wordmark, for dark backgrounds
export const LOGO_ICON_SRC = "/assets/goflexa-icon.png"

export function BrandLogo({
  className = "h-8 lg:h-10",
  variant = "auto",
}: {
  className?: string
  variant?: "auto" | "light" | "dark"
}) {
  if (variant === "light") {
    return <img alt="GoFlexa" className={`w-auto ${className}`} src={LOGO_LIGHT_SRC} />
  }
  if (variant === "dark") {
    return <img alt="GoFlexa" className={`w-auto ${className}`} src={LOGO_DARK_SRC} />
  }
  return (
    <>
      <img alt="GoFlexa" className={`w-auto dark:hidden ${className}`} src={LOGO_LIGHT_SRC} />
      <img alt="GoFlexa" className={`hidden w-auto dark:block ${className}`} src={LOGO_DARK_SRC} />
    </>
  )
}
