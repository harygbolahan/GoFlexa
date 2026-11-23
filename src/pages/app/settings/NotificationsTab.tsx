import { useCallback, useEffect, useState } from "react"
import { toast } from "react-toastify"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import {
  notificationsApi,
  type NotificationChannel,
  type NotificationPreferences,
  type TelegramLink,
  type TelegramLinkCode,
} from "@/lib/api/notifications"
import { SECTION_DIVIDER, Section, StatusPill } from "./shared"

const CHANNEL_LABELS: Record<NotificationChannel, string> = {
  database: "In-app",
  mail: "Email",
  telegram: "Telegram",
}

export function NotificationsTab() {
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null)
  const [telegram, setTelegram] = useState<TelegramLink | null>(null)
  const [loadError, setLoadError] = useState<string>()

  const load = useCallback(
    () =>
      Promise.all([notificationsApi.preferences(), notificationsApi.telegram()]).then(
        ([p, t]) => {
          setPrefs(p)
          setTelegram(t)
          setLoadError(undefined)
        },
        (err) => setLoadError(errorMessage(err))
      ),
    []
  )

  useEffect(() => {
    void load()
  }, [load])

  const toggle = async (event: string, channel: NotificationChannel, enabled: boolean) => {
    if (!prefs) return
    const previous = prefs
    setPrefs({
      ...prefs,
      preferences: { ...prefs.preferences, [event]: { ...prefs.preferences[event], [channel]: enabled } },
    })
    try {
      setPrefs(await notificationsApi.updatePreferences({ [event]: { [channel]: enabled } }))
    } catch (err) {
      setPrefs(previous)
      toast.error(errorMessage(err, "Unable to save that preference"))
    }
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center text-sm text-muted-foreground">
        <p>{loadError}</p>
        <button type="button" className="appOutlineBtn" onClick={() => void load()}>
          Try again
        </button>
      </div>
    )
  }

  if (!prefs || !telegram) {
    return (
      <div className="flex justify-center py-16 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  }

  // Telegram only shows once an admin has configured the bot.
  const channels = prefs.channels.filter((c) => c !== "telegram" || telegram.available)

  return (
    <div className="w-full space-y-4 py-1 md:py-4 lg:space-y-5 2xl:space-y-6 2xl:py-5">
      <Section title="Notifications" description="Choose where we tell you about activity on your account.">
        <div
          className="grid items-center gap-x-2 gap-y-3 text-sm"
          style={{ gridTemplateColumns: `1fr repeat(${channels.length}, 4rem)` }}
        >
          <span />
          {channels.map((c) => (
            <span key={c} className="text-center text-xs font-medium text-muted-foreground">
              {CHANNEL_LABELS[c]}
            </span>
          ))}
          {prefs.events.filter((e) => !e.staff).map(({ event, label }) => (
            <Row
              key={event}
              label={label}
              channels={channels}
              values={prefs.preferences[event]}
              telegramLinked={prefs.telegram_linked}
              onChange={(channel, enabled) => void toggle(event, channel, enabled)}
            />
          ))}
        </div>
        {telegram.available && !prefs.telegram_linked && (
          <p className="text-xs text-muted-foreground">Connect Telegram below to get alerts there.</p>
        )}
      </Section>
      {telegram.available && (
        <>
          {SECTION_DIVIDER}
          <TelegramSection link={telegram} onChanged={load} />
        </>
      )}
      {SECTION_DIVIDER}
      <PushSection />
    </div>
  )
}

function Row({
  label,
  channels,
  values,
  telegramLinked,
  onChange,
}: {
  label: string
  channels: NotificationChannel[]
  values: Record<NotificationChannel, boolean>
  telegramLinked: boolean
  onChange: (channel: NotificationChannel, enabled: boolean) => void
}) {
  return (
    <>
      <span className="text-secondary-foreground">{label}</span>
      {channels.map((c) => {
        const disabled = c === "telegram" && !telegramLinked
        return (
          <span key={c} className="flex justify-center">
            <input
              type="checkbox"
              aria-label={`${label}: ${CHANNEL_LABELS[c]}`}
              className="size-5 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40"
              checked={!disabled && values[c]}
              disabled={disabled}
              onChange={(e) => onChange(c, e.target.checked)}
            />
          </span>
        )
      })}
    </>
  )
}

function TelegramSection({ link, onChanged }: { link: TelegramLink; onChanged: () => Promise<void> }) {
  const [code, setCode] = useState<TelegramLinkCode | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    try {
      await fn()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const connect = () => run(async () => setCode(await notificationsApi.telegramLinkCode()))

  const check = () =>
    run(async () => {
      const latest = await notificationsApi.telegram()
      if (latest.linked) {
        setCode(null)
        await onChanged()
        toast.success("Telegram connected")
      } else {
        toast.info("Not connected yet. Send the code to the bot, then check again.")
      }
    })

  const disconnect = () =>
    run(async () => {
      await notificationsApi.unlinkTelegram()
      await onChanged()
      toast.success("Telegram disconnected")
    })

  return (
    <Section title="Telegram" description="Get alerts from our Telegram bot.">
      <div className="flex items-center gap-2 text-sm">
        <StatusPill on={link.linked} onLabel="Connected" offLabel="Not connected" />
        {link.linked && link.telegram_username && <span className="text-muted-foreground">@{link.telegram_username}</span>}
      </div>

      {link.linked ? (
        <div className="flex justify-end">
          <button type="button" className="appOutlineBtn appOutlineBtnDelete" onClick={() => void disconnect()} disabled={busy}>
            {busy ? <Spinner /> : "Disconnect"}
          </button>
        </div>
      ) : code ? (
        <div className="space-y-3 rounded-xl bg-border-light p-4 text-sm">
          <p>
            Open the bot and send it this code. It expires at{" "}
            {new Date(code.expires_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
          </p>
          <p className="text-center font-mono text-2xl font-bold tracking-widest">{code.code}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <a href={code.link} target="_blank" rel="noopener noreferrer" className="appOutlineBtn">
              Open Telegram
            </a>
            <button type="button" className="appBtn" onClick={() => void check()} disabled={busy}>
              {busy ? <Spinner /> : "I've sent it"}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button type="button" className="appBtn" onClick={() => void connect()} disabled={busy}>
            {busy ? <Spinner /> : "Connect Telegram"}
          </button>
        </div>
      )}
    </Section>
  )
}

/** Browser push permission for this device (no server side yet). */
function PushSection() {
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  )

  const enable = async () => {
    if (typeof Notification === "undefined") return
    setPerm(await Notification.requestPermission())
  }

  return (
    <Section title="This device" description="Instant browser alerts for your orders and messages.">
      {perm === "granted" ? (
        <p className="text-sm font-medium text-success">Enabled on this device</p>
      ) : perm === "denied" ? (
        <p className="text-sm font-medium text-destructive">Blocked in your browser settings</p>
      ) : perm === "unsupported" ? (
        <p className="text-sm font-medium text-muted-foreground">Not supported on this device</p>
      ) : (
        <button type="button" className="text-sm font-medium text-primary hover:underline" onClick={() => void enable()}>
          Enable on this device
        </button>
      )}
    </Section>
  )
}
