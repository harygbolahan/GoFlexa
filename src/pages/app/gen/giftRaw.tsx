import { I_7926f34 } from "@/components/icons/gen"

export function giftRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Back button"
              className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
            >
              <I_7926f34 className="size-4 lg:size-5" />
            </button>
            <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
              Gift Cards
            </p>
          </div>
        </div>
      </main>
    </>
  )
}
