import { useState } from "react"
import { X, Smartphone, Share, PlusSquare, MoreVertical, Download, ExternalLink } from "lucide-react"

interface MobileAppModalProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileAppModal({ isOpen, onClose }: MobileAppModalProps) {
  const [platform, setPlatform] = useState<"ios" | "android">("ios")

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-[24px] bg-white p-6 shadow-2xl transition-all dark:bg-Oil sm:p-8 dark:border dark:border-white/10 z-10">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 flex size-9 items-center justify-center rounded-full bg-DesertStorm text-RangoonGreen transition hover:bg-PeachSchnapps dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          aria-label="Close modal"
        >
          <X className="size-4.5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-PortlandOrange text-white shadow-md">
            <Smartphone className="size-6" />
          </div>
          <div>
            <h3 className="font-clash text-xl font-bold sm:text-2xl">Install the GoFlexa App</h3>
            <p className="text-xs text-StormDust dark:text-gray-400 sm:text-sm">
              Use it like a native app — no app store required.
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-StormDust dark:text-gray-300 sm:text-sm">
          Add <span className="font-semibold text-PortlandOrange">app.goflexa.co</span> to your home screen for instant access, instant notifications, and faster transactions.
        </p>

        {/* Platform Selector Tabs */}
        <div className="mt-6 flex rounded-xl bg-DesertStorm p-1 dark:bg-RangoonGreen/80">
          <button
            onClick={() => setPlatform("ios")}
            className={`flex-1 rounded-lg py-2.5 text-center text-xs font-semibold transition sm:text-sm ${
              platform === "ios"
                ? "bg-white text-PortlandOrange shadow dark:bg-Oil"
                : "text-StormDust hover:text-RangoonGreen dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            🍎 iOS (Safari)
          </button>
          <button
            onClick={() => setPlatform("android")}
            className={`flex-1 rounded-lg py-2.5 text-center text-xs font-semibold transition sm:text-sm ${
              platform === "android"
                ? "bg-white text-PortlandOrange shadow dark:bg-Oil"
                : "text-StormDust hover:text-RangoonGreen dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            🤖 Android (Chrome)
          </button>
        </div>

        {/* Steps */}
        <div className="mt-6 space-y-3.5">
          {platform === "ios" ? (
            <>
              <div className="flex items-start gap-3 rounded-xl bg-DesertStorm/60 p-3.5 dark:bg-white/5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-xs font-bold text-white">
                  1
                </span>
                <p className="text-xs leading-5 sm:text-sm text-RangoonGreen dark:text-gray-200">
                  Open <span className="font-semibold text-PortlandOrange">app.goflexa.co</span> in the Safari browser.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-DesertStorm/60 p-3.5 dark:bg-white/5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-xs font-bold text-white">
                  2
                </span>
                <div className="text-xs leading-5 sm:text-sm text-RangoonGreen dark:text-gray-200">
                  Tap the <span className="inline-flex items-center gap-1 font-semibold"><Share className="size-3.5" /> Share</span> icon in Safari&apos;s bottom toolbar.
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-DesertStorm/60 p-3.5 dark:bg-white/5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-xs font-bold text-white">
                  3
                </span>
                <div className="text-xs leading-5 sm:text-sm text-RangoonGreen dark:text-gray-200">
                  Scroll down and tap <span className="inline-flex items-center gap-1 font-semibold"><PlusSquare className="size-3.5" /> Add to Home Screen</span>, then tap Add.
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 rounded-xl bg-DesertStorm/60 p-3.5 dark:bg-white/5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-xs font-bold text-white">
                  1
                </span>
                <p className="text-xs leading-5 sm:text-sm text-RangoonGreen dark:text-gray-200">
                  Open <span className="font-semibold text-PortlandOrange">app.goflexa.co</span> in the Chrome browser.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-DesertStorm/60 p-3.5 dark:bg-white/5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-xs font-bold text-white">
                  2
                </span>
                <div className="text-xs leading-5 sm:text-sm text-RangoonGreen dark:text-gray-200">
                  Tap the <span className="inline-flex items-center gap-1 font-semibold"><MoreVertical className="size-3.5" /> Menu</span> button (three dots in top right).
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-DesertStorm/60 p-3.5 dark:bg-white/5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-PortlandOrange text-xs font-bold text-white">
                  3
                </span>
                <div className="text-xs leading-5 sm:text-sm text-RangoonGreen dark:text-gray-200">
                  Select <span className="inline-flex items-center gap-1 font-semibold"><Download className="size-3.5" /> Install app</span> (or Add to Home Screen), then confirm.
                </div>
              </div>
            </>
          )}
        </div>

        {/* CTA */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a
            href="https://app.goflexa.co"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[48px] flex-1 items-center justify-center gap-2 rounded-[300px] bg-PortlandOrange px-6 font-medium text-white shadow-md transition hover:bg-PortlandOrange/90"
          >
            <span>Open GoFlexa App</span>
            <ExternalLink className="size-4" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="flex h-[48px] items-center justify-center rounded-[300px] border border-RangoonGreen/10 px-6 font-medium text-RangoonGreen transition hover:bg-DesertStorm dark:border-white/10 dark:text-white dark:hover:bg-white/10"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}
