import PhoneInputModule from "react-phone-input-2"
import "react-phone-input-2/lib/bootstrap.css"

// The package is CommonJS; depending on the bundler the component is either the
// module itself or its `default` property.
const PhoneInputBase = (
  "default" in PhoneInputModule
    ? (PhoneInputModule as unknown as { default: typeof PhoneInputModule }).default
    : PhoneInputModule
) as typeof PhoneInputModule

interface PhoneInputProps {
  value: string
  onChange: (value: string, dialCode: string) => void
  error?: string
  /** `bootstrap` keeps react-phone-input-2's stock skin (used on the settings form). */
  variant?: "auth" | "bootstrap"
}

export function PhoneInput({ value, onChange, error, variant = "auth" }: PhoneInputProps) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className={variant === "auth" ? "app-phone-input" : ""}>
        <PhoneInputBase
          country="ng"
          value={value}
          enableSearch
          placeholder="Phone Number"
          inputProps={{ name: "phoneNumber" }}
          inputClass={
            variant === "auth"
              ? "form-control h-11 bg-transparent! 2xl:h-12 w-full! focus:border-2! focus-visible:ring-0! focus:outline-none! focus:border-primary! hover:border-border!"
              : "form-control h-11 w-full! focus:border-2! focus-visible:ring-0! focus:outline-none! focus:border-primary! hover:border-border! 2xl:h-12"
          }
          onChange={(val, data) =>
            onChange(
              val,
              "dialCode" in data ? (data as { dialCode: string }).dialCode : ""
            )
          }
        />
      </div>
      {error && (
        <span className="text-xs tracking-wide text-destructive">{error}</span>
      )}
    </div>
  )
}
