import { I_4235ee4, I_f219f2d } from "@/components/icons/gen"

/** The video on getting a one-time SMS order. */
export function SmsTutorialLink() {
  return (
    <a
      href="https://youtu.be/FxChcfD0q3E?si=qADQfaNikDKQSoag"
      target="_blank"
      rel="noreferrer"
      className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5"
    >
      <I_4235ee4 className="size-4 shrink-0 text-[#FF0000]" />
      <span className="flex-1 text-xs font-medium text-foreground">Watch tutorial on how to get SMS orders</span>
      <I_f219f2d className="size-5 shrink-0 text-primary" />
    </a>
  )
}
