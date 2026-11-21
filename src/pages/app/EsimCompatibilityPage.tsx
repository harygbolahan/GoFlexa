import { useNavigate } from "react-router-dom"
import { I_7926f34 } from "@/components/icons/gen"

const DISCLAIMER =
  "Disclaimer : eSIM compatibility may vary depending on your exact device model, region, and carrier. Please verify that your specific device supports eSIM before purchasing."

const BRANDS: [string, string][] = [
  ["Apple", "iPhone XR, XS, XS Max, 11, 11 Pro, 11 Pro Max, SE (3rd Gen), 12 series, 13 series, 14 series, 15 series, 16 series, 17 series"],
  ["Samsung", "Galaxy S20–S26 series, S23/S24/S25 FE, A54, A55, A56, Z Fold series, Z Flip series"],
  ["Google", "Pixel 4–11 series, Pixel 6a, 7a, 8a, 9a, Pixel Fold"],
  ["Xiaomi", "Xiaomi 12T Pro, Xiaomi 13/13 Pro/13T/13T Pro, Xiaomi 14/14T/14T Pro, Xiaomi 15/15T/15T Pro"],
  ["Motorola", "Razr 40/40 Ultra, Razr 50/50 Ultra, Razr 60/60 Ultra, selected Edge models"],
  ["HONOR", "Selected Magic and flagship models"],
  ["OnePlus", "Selected OnePlus 11, 12, 13 series"],
  ["OPPO", "Selected Find X and Reno models"],
  ["TECNO", "Most popular models currently do not support eSIM"],
  ["Infinix", "Most popular models currently do not support eSIM"],
  ["itel", "Most popular models currently do not support eSIM"],
]

/** Static eSIM device compatibility list. */
export function EsimCompatibilityPage() {
  const navigate = useNavigate()

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back button"
          onClick={() => navigate(-1)}
          className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
        >
          <I_7926f34 className="size-4 lg:size-5" />
        </button>
        <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">
          Recommended list
        </p>
      </div>
      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full items-start gap-2 rounded-lg bg-destructive-surface px-4 py-3.5">
          <svg
            stroke="currentColor"
            fill="currentColor"
            strokeWidth="0"
            viewBox="0 0 1024 1024"
            className="size-4 shrink-0 text-primary"
            height="1em"
            width="1em"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm32 664c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V456c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272zm-32-344a48.01 48.01 0 0 1 0-96 48.01 48.01 0 0 1 0 96z" />
          </svg>
          <p className="flex-1 text-xs font-medium text-primary">{DISCLAIMER}</p>
        </div>
        <div className="flex w-full flex-col gap-6">
          {BRANDS.map(([brand, models]) => (
            <div key={brand} className="flex w-full flex-col gap-2">
              <p className="text-[15px] font-semibold text-foreground">{brand}</p>
              <p className="text-xs leading-[1.11] text-muted-foreground">{models}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
