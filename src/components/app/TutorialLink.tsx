import { Link } from "react-router-dom"
import { I_4235ee4, I_f219f2d } from "@/components/icons/gen"
import { tutorialsEnabled, usePublicConfig } from "@/lib/api/config"

/**
 * The "watch tutorial" strip on a service page. Opens the Tutorials page,
 * whose videos admins manage; hidden while Tutorials is switched off.
 */
export function TutorialLink({ children }: { children: React.ReactNode }) {
  const config = usePublicConfig()
  if (!tutorialsEnabled(config)) return null

  return (
    <Link to="/tutorials" className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5">
      <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
      <span className="flex-1 text-xs font-medium text-foreground">{children}</span>
      <I_f219f2d className="size-5 shrink-0 text-primary" />
    </Link>
  )
}
