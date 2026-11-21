import { Dialog } from "radix-ui"
import { useNavigate } from "react-router-dom"
import { I_7926f34 } from "@/components/icons/gen"

/** Mirrors the `isGiftCardServiceActive: false` config: the page shell with a blocking maintenance dialog. */
export function GiftcardsPage() {
  const navigate = useNavigate()
  const goHome = () => navigate("/home")

  return (
    <>
      <div className="flex w-full flex-col gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Back button"
            onClick={() => navigate(-1)}
            className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden md:size-10 lg:size-12"
          >
            <I_7926f34 className="size-4 lg:size-5" />
          </button>
          <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
            Gift Cards
          </p>
        </div>
      </div>

      <Dialog.Root open onOpenChange={(o) => !o && goHome()}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-overlay-show data-[state=closed]:animate-overlay-hide" />
          <Dialog.Content
            aria-describedby={undefined}
            style={{ maxWidth: 400 }}
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-border-light bg-background p-6 text-foreground shadow-lg focus:outline-none data-[state=open]:animate-content-show data-[state=closed]:animate-content-hide"
          >
            <Dialog.Title className="title mb-2 text-xl text-foreground">
              Gift cards are unavailable
            </Dialog.Title>
            <div className="flex flex-col items-center gap-5 pt-4 pb-2 text-center">
              <span className="relative flex size-16 items-center justify-center rounded-full bg-primary/10">
                <span className="absolute inset-0 rounded-full border border-primary/25" />
                <svg
                  stroke="currentColor"
                  fill="currentColor"
                  strokeWidth="0"
                  viewBox="0 0 256 256"
                  className="size-7 text-primary"
                  height="1em"
                  width="1em"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M232,96a72,72,0,0,1-100.94,66L79,222.22c-.12.14-.26.29-.39.42a32,32,0,0,1-45.26-45.26c.14-.13.28-.27.43-.39L94,124.94a72.07,72.07,0,0,1,83.54-98.78,8,8,0,0,1,3.93,13.19L144,80l5.66,26.35L176,112l40.65-37.52a8,8,0,0,1,13.19,3.93A72.6,72.6,0,0,1,232,96Z" />
                </svg>
              </span>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                This service is temporarily switched off while we run maintenance. It'll be back shortly.
              </p>
              <button
                type="button"
                onClick={goHome}
                className="group mt-1 flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 font-satoshi text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <svg
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 transition-transform group-hover:-translate-x-0.5"
                  height="1em"
                  width="1em"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                Back to home
              </button>
            </div>
            <Dialog.Close className="absolute top-4 right-4 rounded-full opacity-80 transition-opacity hover:opacity-100 focus:outline-none">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6">
                <circle cx="12" cy="12" r="12" fill="#EFF8FF" />
                <path
                  d="M15.7501 7L11.9996 10.75L8.24989 7L7 8.25L10.7497 12L7 15.75L8.24989 17L11.9996 13.25L15.7501 17L17 15.75L13.2503 12L17 8.25L15.7501 7Z"
                  fill="#1D2939"
                />
              </svg>
              <span className="sr-only">Close</span>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
