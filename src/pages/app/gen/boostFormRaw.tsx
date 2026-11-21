import {
  I_02fc921,
  I_160745e,
  I_18a6e45,
  I_39bf426,
  I_7926f34,
  I_8a191ae,
  I_e8a6170,
  I_f36f16c,
} from "@/components/icons/gen"

export function boostFormRaw() {
  return (
    <>
      <main className="min-w-0 flex-1 lg:pl-2">
        <div className="flex w-full flex-col gap-4">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Back button"
                className="flex size-9 items-center justify-center rounded-full bg-card text-foreground hover:bg-background md:size-10 lg:size-12"
              >
                <I_7926f34 className="size-4 lg:size-5" />
              </button>
              <div className="flex flex-col">
                <p className="font-satoshi text-xl font-bold text-foreground md:text-2xl lg:text-[28px]">
                  Boost Service
                </p>
                <p className="text-xs text-muted-foreground sm:hidden">
                  Step 1 of 4 — Category
                </p>
              </div>
            </div>
            <ol className="hidden items-center gap-2 sm:flex">
              <li className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-2 rounded-full px-2 py-1 text-sm text-foreground transition"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-primary bg-primary text-xs font-semibold text-white">
                    1
                  </span>
                  <span className="font-semibold">Category</span>
                </button>
                <I_160745e className="size-4 shrink-0 text-border-light" />
              </li>
              <li className="flex items-center gap-2">
                <button
                  type="button"
                  disabled
                  className="flex cursor-not-allowed items-center gap-2 rounded-full px-2 py-1 text-sm text-muted-foreground transition"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border-light text-xs font-semibold text-muted-foreground">
                    2
                  </span>
                  <span className="font-medium">Sub category</span>
                </button>
                <I_160745e className="size-4 shrink-0 text-border-light" />
              </li>
              <li className="flex items-center gap-2">
                <button
                  type="button"
                  disabled
                  className="flex cursor-not-allowed items-center gap-2 rounded-full px-2 py-1 text-sm text-muted-foreground transition"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border-light text-xs font-semibold text-muted-foreground">
                    3
                  </span>
                  <span className="font-medium">Service</span>
                </button>
                <I_160745e className="size-4 shrink-0 text-border-light" />
              </li>
              <li className="flex items-center gap-2">
                <button
                  type="button"
                  disabled
                  className="flex cursor-not-allowed items-center gap-2 rounded-full px-2 py-1 text-sm text-muted-foreground transition"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border-light text-xs font-semibold text-muted-foreground">
                    4
                  </span>
                  <span className="font-medium">Details</span>
                </button>
              </li>
            </ol>
            <div className="flex w-full flex-col gap-4 bg-background lg:rounded-2xl lg:p-6">
              <div className="flex flex-col gap-1">
                <p className="text-[15px] font-semibold text-foreground">
                  Choose a platform
                </p>
                <p className="text-xs text-muted-foreground">
                  Pick the platform you want to boost. Not listed? Choose
                  "Other".
                </p>
              </div>
              <div className="relative w-full">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground 2xl:left-4">
                  <I_39bf426 className="size-4" />
                </span>
                <input
                  type="search"
                  className="focus:shadow-outline block h-11 w-full appearance-none rounded-full border border-border bg-background px-2 py-2 pr-10 pl-10 text-sm shadow-sm focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:py-2 2xl:rounded-full 2xl:border 2xl:px-3 2xl:pl-11 [&::-webkit-search-cancel-button]:appearance-none"
                  placeholder="Search platform"
                  defaultValue=""
                  style={{}}
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Apple"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fapple.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Apple
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Audiomack"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Faudio-mac.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Audiomack
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Bluesky"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fbluesky.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Bluesky
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Discord"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fdiscord.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Discord
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Facebook"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Ffacebook.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Facebook
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-light bg-white text-sm text-[#4285F4] transition group-hover:scale-105 lg:size-10">
                    <I_e8a6170 className="size-1/2" />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Google
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Instagram"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Finstagram.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Instagram
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Kick"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fkick.jpg&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Kick
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FE2C55] text-sm text-white transition group-hover:scale-105 lg:size-10">
                    <I_f36f16c className="size-1/2" />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Likee
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="LinkedIn"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Flinkedin.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    LinkedIn
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Pinterest"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fpinterest.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Pinterest
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Quora"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fquora.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Quora
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Reddit"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Freddit.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Reddit
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Shopee"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fshopee.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Shopee
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Snapchat"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fsnapchat.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Snapchat
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Spotify"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fspotify.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Spotify
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Telegram"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Ftelegram.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Telegram
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="TikTok"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Ftiktok.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    TikTok
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#9146FF] text-sm text-white transition group-hover:scale-105 lg:size-10">
                    <I_8a191ae className="size-1/2" />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Twitch
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Website"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fwebsite.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Website
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="WhatsApp"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fwhatsapp.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    WhatsApp
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black text-sm text-white transition group-hover:scale-105 lg:size-10">
                    <I_02fc921 className="size-1/2" />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    X (Twitter)
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="Yandex"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fyandex.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    Yandex
                  </span>
                </button>
                <button
                  type="button"
                  className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border-light p-3 text-center transition hover:border-primary/40 hover:bg-primary/5 lg:p-4"
                >
                  <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm transition group-hover:scale-105 lg:size-10">
                    <img
                      alt="YouTube"
                      className="object-contain"
                      sizes="100vw"
                      src="/_next/image?url=%2Fassets%2Fproduct%2Fyoutube.png&w=3840&q=75"
                    />
                  </span>
                  <span className="line-clamp-1 w-full text-xs font-medium text-foreground">
                    YouTube
                  </span>
                </button>
              </div>
              <button
                type="button"
                className="mx-auto flex items-center gap-1.5 rounded-full border border-border-light px-4 py-2 text-xs font-medium text-foreground transition hover:bg-muted"
              >
                Show 29 more platforms
                <I_18a6e45 className="size-4 transition" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
