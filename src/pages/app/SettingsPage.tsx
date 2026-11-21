import { useState } from "react"
import { DatePicker, Select, Upload } from "antd"
import dayjs, { type Dayjs } from "dayjs"
import { toast } from "react-toastify"
import { AuthInput } from "@/components/auth/AuthInput"
import { PhoneInput } from "@/components/auth/PhoneInput"
import { I_2009b7a, I_976b4df } from "@/components/icons/gen"
import { useAuth } from "@/context/AuthContext"
import { mockAuthApi } from "@/lib/mockAuth"
import { useUserState } from "@/lib/useUserState"
import { LOCATIONS } from "@/mock/locations"

const TABS = ["Profile", "Security", "Notifications"] as const
type Tab = (typeof TABS)[number]

interface Profile {
  phoneNumber: string
  avatar: string
  country?: string
  state?: string
  city?: string
  address: string
  dob?: string
}

const NOTIFICATIONS = [
  { key: "addAccountEmail", title: "Add Account Email Notification", text: "Get notified when a new account is added to the platform" },
  { key: "messagesSms", title: "Messages SMS Notification", text: "Get notified when you get new messages" },
  { key: "messagesEmail", title: "Messages Email Notification", text: "Get notified when you get new messages" },
  { key: "reviewEmail", title: "Review Email Notification", text: "Be notified when your account gets approved" },
] as const

const READONLY_FIELD =
  "flex h-11 w-full min-w-[200px] items-center rounded border border-border bg-border-light px-3 py-2.5 font-sans text-base font-normal text-foreground/50 select-none 2xl:h-12 2xl:px-4 2xl:text-lg"

const SECTION_DIVIDER = <div className="border border-border-light"></div>

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>("Profile")

  return (
    <div>
      <div className="acct-wrap py-5 md:py-10 2xl:py-12">
        <h2 className="title">Account settings</h2>
        <div className="mt-2 min-h-[80dvh] rounded bg-background py-3 md:mt-4 md:px-10 md:py-6 lg:mt-5 2xl:mt-6">
          <div className="mx-auto md:w-[95%]">
            <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative w-full px-4 py-2 text-xs font-medium transition md:text-sm ${
                    tab === t ? "text-primary" : "text-muted-foreground hover:text-primary"
                  }`}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  {tab === t && (
                    <span className="absolute inset-0 z-10 border-b border-b-primary md:border-b-2"></span>
                  )}
                  {t}
                </button>
              ))}
            </div>
            <div className="w-full py-2 md:py-4">
              {tab === "Profile" && <ProfileTab />}
              {tab === "Security" && <SecurityTab />}
              {tab === "Notifications" && <NotificationsTab />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProfileTab() {
  const { user } = useAuth()
  const [profile, setProfile] = useUserState<Profile>("profile", {
    phoneNumber: "234",
    avatar: "",
    address: "",
  })
  const [draft, setDraft] = useState<Profile>(profile)
  const patch = (p: Partial<Profile>) => setDraft((d) => ({ ...d, ...p }))

  const states = LOCATIONS.find((c) => c.country === draft.country)?.states ?? []
  const cities = states.find((s) => s.name === draft.state)?.cities ?? []

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (draft.phoneNumber.replace(/\D/g, "").length < 8) return void toast.error("Enter a valid phone number")
    if (!draft.country) return void toast.error("Select your country of residence")
    if (!draft.state) return void toast.error("Select your state")
    if (!draft.city) return void toast.error("Select your city")
    if (!draft.address.trim()) return void toast.error("Enter your address")
    if (!draft.dob) return void toast.error("Select your date of birth")
    setProfile(draft)
    toast.success("Profile updated successfully")
  }

  return (
    <form onSubmit={submit} className="w-full space-y-4 md:py-4 lg:space-y-5 2xl:space-y-6 2xl:py-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row">
        <div className="space-y-1 text-secondary-foreground">
          <h3 className="font-semibold">Personal Information</h3>
          <p className="text-sm text-muted-foreground">
            Make adjustments to your personal <br /> information and save them.
          </p>
        </div>
        <div className="w-full space-y-3 md:w-[40%]">
          <div className="">
            <div className={READONLY_FIELD}>{user?.name}</div>
            <p className="text-xs text-muted-foreground">You can update your name after 7 days</p>
          </div>
          <div className={READONLY_FIELD}>{user?.email}</div>
          <PhoneInput variant="bootstrap" value={draft.phoneNumber} onChange={(v) => patch({ phoneNumber: v })} />
        </div>
      </div>
      {SECTION_DIVIDER}
      <div className="flex flex-col justify-between gap-3 md:flex-row">
        <div className="space-y-1 text-secondary-foreground">
          <h3 className="font-semibold">Avatar</h3>
          <p className="text-sm text-muted-foreground">Select a nice picture of yourself.</p>
        </div>
        <div className="flex w-full items-center justify-between gap-4 md:w-[40%]">
          <img
            alt="profile"
            width="400"
            height="400"
            className="size-20 rounded-full object-cover"
            src={draft.avatar || "/assets/demo-user.png"}
          />
          <div className="">
            <div className="rounded border border-dashed border-border">
              <div className="max-w-[280px] overflow-hidden">
                <Upload.Dragger
                  name="image"
                  accept="image/*"
                  showUploadList={false}
                  multiple={false}
                  beforeUpload={(file) => {
                    if (file.size > 2 * 1024 * 1024) {
                      toast.error("Image must be smaller than 2MB")
                      return Upload.LIST_IGNORE
                    }
                    const reader = new FileReader()
                    reader.onload = () => patch({ avatar: String(reader.result) })
                    reader.readAsDataURL(file)
                    return false
                  }}
                >
                  <div className="b flex cursor-pointer flex-col items-center justify-center gap-2 rounded px-3 py-3 text-center hover:bg-muted">
                    <img alt="" width="30" height="30" className="rounded-full object-cover" src="/assets/icons/gallry.png" />
                    <h2 className="text-xs font-light text-muted-foreground">
                      <span className="font-medium text-foreground">Click to replace</span> or drag and drop <br />
                      SVG, PNG, JPG or GIF (max 800 x 400px)
                    </h2>
                  </div>
                </Upload.Dragger>
              </div>
            </div>
          </div>
        </div>
      </div>
      {SECTION_DIVIDER}
      <div className="flex flex-col justify-between gap-3 md:flex-row">
        <div className="space-y-1 text-secondary-foreground">
          <h3 className="font-semibold">Additional Information</h3>
          <p className="text-sm text-muted-foreground">Verify your Identity</p>
        </div>
        <div className="w-full space-y-3 md:w-[40%]">
          <div className="grid grid-cols-2 gap-2">
            <div className="text-textDark">
              <Select
                size="large"
                className="my-select capitalize"
                style={{ width: "100%" }}
                placeholder="Country of residence"
                value={draft.country}
                onChange={(country) => patch({ country, state: undefined, city: undefined })}
                options={LOCATIONS.map((c) => ({ value: c.country, label: c.country }))}
                suffixIcon={<I_2009b7a />}
                showSearch
              />
            </div>
            <div className="text-textDark">
              <Select
                size="large"
                className="my-select capitalize"
                style={{ width: "100%" }}
                placeholder="Select State"
                value={draft.state}
                onChange={(state) => patch({ state, city: undefined })}
                options={states.map((s) => ({ value: s.name, label: s.name }))}
                suffixIcon={<I_2009b7a />}
                showSearch
              />
            </div>
          </div>
          <div className="text-textDark">
            <Select
              size="large"
              className="my-select capitalize"
              style={{ width: "100%" }}
              placeholder="Select City"
              value={draft.city}
              onChange={(city) => patch({ city })}
              options={cities.map((c) => ({ value: c, label: c }))}
              suffixIcon={<I_2009b7a />}
              showSearch
            />
          </div>
          <div className="flex w-full min-w-[200px] flex-col gap-1.5">
            <label className="text-sm font-medium text-secondary-foreground md:text-base">User address</label>
            <div className="relative">
              <input
                type="text"
                className="block w-full appearance-none rounded-xl border-2 border-border bg-background px-2 py-2 leading-normal focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:py-2 2xl:rounded-2xl 2xl:border-[2.5px] 2xl:px-3"
                name="address"
                placeholder="Type your address here"
                value={draft.address}
                onChange={(e) => patch({ address: e.target.value })}
              />
            </div>
          </div>
          <div className="text-textDark">
            <label className="block text-sm md:pb-1 lg:text-base" htmlFor="dateOfBirth"></label>
            <DatePicker
              id="dateOfBirth"
              name="dateOfBirth"
              size="large"
              className="my-date-picker h-11 w-full"
              format="DD/MM/YY"
              placeholder="Date of birth (DD/MM/YY)"
              value={draft.dob ? dayjs(draft.dob) : null}
              onChange={(d: Dayjs | null) => patch({ dob: d ? d.format("YYYY-MM-DD") : undefined })}
              disabledDate={(d) => d.isAfter(dayjs().subtract(18, "year"))}
              defaultPickerValue={dayjs().subtract(18, "year")}
              suffixIcon={<I_976b4df />}
            />
          </div>
        </div>
      </div>
      {SECTION_DIVIDER}
      <div className="flex items-center justify-end">
        <button type="submit" className="appBtn mb-10 md:mb-0">
          Save & Proceed
        </button>
      </div>
    </form>
  )
}

function SecurityTab() {
  const { user } = useAuth()
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pin, setPin] = useUserState<string>("withdrawalPin", "")
  const [pinDraft, setPinDraft] = useState("")

  const reset = () => {
    setCurrent("")
    setPassword("")
    setConfirm("")
    setErrors({})
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!current) next.current = "Current password is required"
    if (!password) next.password = "Password is required"
    else if (password.length < 3 || password.length > 30) next.password = "Password must be 3-30 characters"
    if (confirm !== password) next.confirm = "Passwords do not match"
    setErrors(next)
    if (Object.keys(next).length || !user) return
    setBusy(true)
    try {
      await mockAuthApi.changePassword(user.email, current, password)
      toast.success("Password updated successfully")
      reset()
    } catch (err) {
      setErrors({ current: err instanceof Error ? err.message : "Unable to update password" })
    } finally {
      setBusy(false)
    }
  }

  const savePin = () => {
    if (!/^\d{4}$/.test(pinDraft)) return void toast.error("Enter a 4-digit PIN")
    setPin(pinDraft)
    setPinDraft("")
    toast.success(pin ? "Withdrawal PIN updated" : "Withdrawal PIN created")
  }

  const digits = Array.from({ length: 4 }, (_, i) => pinDraft[i] ?? "")

  return (
    <form onSubmit={submit} className="w-full space-y-4 md:py-4 lg:space-y-5 2xl:space-y-6 2xl:py-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row">
        <div className="space-y-1 text-secondary-foreground">
          <h3 className="font-semibold">Password</h3>
          <p className="text-sm text-muted-foreground">
            Please enter your current password to <br /> change your password.
          </p>
        </div>
        <div className="w-full space-y-3 md:w-[37%]">
          <AuthInput
            label="Current Password"
            type="password"
            name="prePassword"
            placeholder="Type your Current Password here"
            value={current}
            error={errors.current}
            onChange={(e) => setCurrent(e.target.value)}
          />
          <div>
            <AuthInput
              label="New Password"
              type="password"
              name="password"
              placeholder="Type your Password"
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="mt-2 ml-5 space-y-1 text-xs text-foreground">
              <p className="list-item">Minimum length of 3-30 characters</p>
              <p className="list-item">Only lowercase, numeric and symbols allowed</p>
            </div>
          </div>
          <AuthInput
            label="Confirm password"
            type="password"
            name="confirmPassword"
            placeholder="Type your Confirm password"
            value={confirm}
            error={errors.confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <div className="flex items-center justify-end gap-2 md:gap-4">
            <button type="button" className="appOutlineBtn text-xs md:text-sm 2xl:text-base" onClick={reset}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className="appBtn text-xs disabled:opacity-60 md:text-sm 2xl:text-base">
              {busy ? "Updating..." : "Update password"}
            </button>
          </div>
        </div>
      </div>
      {SECTION_DIVIDER}
      <div className="flex flex-col justify-between md:flex-row">
        <div className="space-y-1 text-secondary-foreground">
          <h3 className="font-semibold">Withdrawal PIN</h3>
          <p className="text-sm text-muted-foreground">Set your withdrawal pin</p>
        </div>
        <div className="mt-2 space-y-3 md:w-[37%]">
          <p className="text-sm">{pin ? " Change Withdrawal pin" : " Create Withdrawal pin"}</p>
          <div className="pt-2">
            <div style={{ display: "flex", alignItems: "center" }}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  id={`pin-${i}`}
                  placeholder="-"
                  autoComplete="off"
                  aria-label={`Please enter OTP character ${i + 1}`}
                  className="mr-2 size-11 w-[56px]! rounded bg-border-light px-2 text-center focus:border-2 focus:border-primary! focus-visible:outline-none md:mr-10 lg:size-14"
                  type="password"
                  inputMode="numeric"
                  value={d}
                  onChange={(e) => {
                    const ch = e.target.value.replace(/\D/g, "").slice(-1)
                    const arr = digits.slice()
                    arr[i] = ch
                    setPinDraft(arr.join(""))
                    if (ch && i < 3) document.getElementById(`pin-${i + 1}`)?.focus()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !digits[i] && i > 0) document.getElementById(`pin-${i - 1}`)?.focus()
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex w-full items-center justify-end">
            <button type="button" className="appBtn" onClick={savePin}>
              {pin ? "Update Pin" : "Create Pin"}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

function NotificationsTab() {
  const [prefs, setPrefs] = useUserState<Record<string, boolean>>("notifPrefs", {})
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  )

  const enable = async () => {
    if (typeof Notification === "undefined") return
    setPerm(await Notification.requestPermission())
  }

  return (
    <div className="flex flex-col justify-between gap-4 py-1 md:flex-row md:py-4 2xl:py-5">
      <div className="space-y-1 text-secondary-foreground">
        <h3 className="font-semibold">Notifications</h3>
        <p className="hidden text-sm text-muted-foreground md:block">
          Get notified on activities within <br />
          GoFlexa
        </p>
        <p className="text-sm text-muted-foreground md:hidden">Get notified on activities within GoFlexa</p>
      </div>
      <div className="w-full space-y-3 md:w-[40%]">
        <div className="space-y-1">
          <p className="text-sm font-medium text-secondary-foreground">Push notifications on this device</p>
          <p className="text-sm font-light text-muted-foreground">Instant alerts for your orders and messages</p>
          <div className="pt-1">
            {perm === "granted" ? (
              <p className="text-sm font-medium text-success">Enabled on this device</p>
            ) : perm === "denied" ? (
              <p className="text-sm font-medium text-destructive">Blocked in your browser settings</p>
            ) : perm === "unsupported" ? (
              <p className="text-sm font-medium text-muted-foreground">Not supported on this device</p>
            ) : (
              <button type="button" className="text-sm font-medium text-primary hover:underline" onClick={enable}>
                Enable on this device
              </button>
            )}
          </div>
        </div>
        {NOTIFICATIONS.map((n) => (
          <div key={n.key} className="flex gap-4">
            <input
              type="checkbox"
              className="size-5 cursor-pointer"
              checked={!!prefs[n.key]}
              onChange={(e) => {
                setPrefs((p) => ({ ...p, [n.key]: e.target.checked }))
                toast.success("Notification preference saved")
              }}
            />
            <div className="space-y-1">
              <p className="text-sm font-medium text-secondary-foreground">{n.title}</p>
              <p className="text-sm font-light text-muted-foreground">{n.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
