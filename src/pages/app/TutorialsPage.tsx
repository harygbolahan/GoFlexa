import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { I_4235ee4, I_7926f34 } from "@/components/icons/gen"
import { Modal } from "@/components/app/Modal"
import { Spinner } from "@/components/auth/Spinner"
import { errorMessage } from "@/lib/api/client"
import { tutorialsApi, type Tutorial } from "@/lib/api/tutorials"

/**
 * How-to videos, managed by admins. YouTube and Vimeo play here; other
 * links open in a new tab. `?category=` preselects a category (pages link
 * here with theirs, e.g. the data page with "Data").
 */
export function TutorialsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const category = params.get("category") ?? ""
  const [state, setState] = useState<{ tutorials: Tutorial[]; categories: string[] } | { error: string } | null>(null)
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const [playing, setPlaying] = useState<Tutorial | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let live = true
    tutorialsApi.list(category || undefined).then(
      (res) => {
        if (!live) return
        setState(res)
        setLoadedFor(category)
      },
      (err) => {
        if (!live) return
        setState({ error: errorMessage(err) })
        setLoadedFor(category)
      }
    )
    return () => {
      live = false
    }
  }, [category, version])

  const loading = loadedFor !== category
  const open = (t: Tutorial) => {
    if (t.embed_url) setPlaying(t)
    else window.open(t.video_url, "_blank", "noopener")
  }
  const pick = (c: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (c) next.set("category", c)
        else next.delete("category")
        return next
      },
      { replace: true }
    )

  let body: React.ReactNode
  if (!state || (loading && !("tutorials" in state))) {
    body = (
      <div className="flex justify-center py-16 text-primary">
        <Spinner className="size-8" />
      </div>
    )
  } else if ("error" in state) {
    body = (
      <div className="flex flex-col items-center gap-3 py-16 text-center text-sm text-muted-foreground">
        <p>{state.error}</p>
        <button type="button" className="appOutlineBtn" onClick={() => setVersion((v) => v + 1)}>
          Try again
        </button>
      </div>
    )
  } else if (state.tutorials.length === 0) {
    body = (
      <p className="py-16 text-center text-sm text-muted-foreground">
        {category ? `No ${category} tutorials yet.` : "No tutorials yet. Check back soon."}
      </p>
    )
  } else {
    body = (
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
        {state.tutorials.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => open(t)}
            className={`group flex flex-col overflow-hidden rounded-2xl border border-border-light bg-background text-left transition-colors hover:border-primary ${
              t.highlight ? "sm:col-span-2 xl:col-span-2" : ""
            }`}
          >
            <div className="relative aspect-video w-full bg-card">
              {t.thumbnail_url ? (
                <img src={t.thumbnail_url} alt="" loading="lazy" className="size-full object-cover" />
              ) : (
                <div className="size-full" style={{ background: t.color ? `${t.color}26` : undefined }} />
              )}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-black/55 text-white transition-transform group-hover:scale-110">
                  <I_4235ee4 className="size-6 text-white" />
                </span>
              </span>
              {t.highlight && (
                <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-white">
                  Featured
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1 p-4">
              {t.category && <span className="text-[11px] font-medium text-primary uppercase">{t.category}</span>}
              <span className="font-satoshi text-base font-bold text-foreground">{t.title}</span>
              {t.description && <span className="line-clamp-2 text-xs text-muted-foreground">{t.description}</span>}
            </div>
          </button>
        ))}
      </div>
    )
  }

  const categories = state && "categories" in state ? state.categories : []

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back button"
          onClick={() => navigate(-1)}
          className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:hidden"
        >
          <I_7926f34 className="size-4" />
        </button>
        <p className="font-satoshi text-base font-bold text-foreground md:text-2xl lg:text-[32px]">Tutorials</p>
      </div>
      <div className="flex w-full flex-col gap-5 rounded-3xl py-2 md:bg-background md:p-6">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {["", ...categories].map((c) => (
              <button
                key={c || "all"}
                type="button"
                onClick={() => pick(c)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === c
                    ? "border-primary bg-destructive-surface text-primary"
                    : "border-border-light text-foreground hover:border-primary"
                }`}
              >
                {c || "All"}
              </button>
            ))}
          </div>
        )}
        {body}
      </div>

      <Modal open={playing !== null} onClose={() => setPlaying(null)} width={880}>
        {playing?.embed_url && (
          <div className="flex flex-col gap-3 p-4">
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={`${playing.embed_url}?autoplay=1`}
                title={playing.title}
                className="size-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            <div>
              <p className="font-satoshi text-lg font-bold text-foreground">{playing.title}</p>
              {playing.description && <p className="text-sm text-muted-foreground">{playing.description}</p>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
