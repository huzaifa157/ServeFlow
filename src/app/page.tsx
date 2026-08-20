import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { CAFE, CAFE_MAPS_URL } from "@/lib/cafe";
import { getPublicMenu } from "@/lib/server/services/menu-service";
import { BrandEmblem } from "@/components/brand";
import { SiteHeader } from "@/components/customer/site-header";
import { SiteFooter } from "@/components/customer/site-footer";
import { HeroSlider, type HeroSlide } from "@/components/customer/hero-slider";
import { buttonClasses } from "@/components/ui/button";
import { Ornament } from "@/components/ui/ornament";
import { formatPrice } from "@/lib/format";

/** The room, the craft, the people - in that order. */
const HERO_SLIDES: HeroSlide[] = [
  {
    src: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?auto=format&fit=crop&w=2400&q=85",
    alt: "The espresso bar, lit by a row of pendant lights, with a barista at work",
  },
  {
    src: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=2400&q=85",
    alt: "Steamed milk being poured into a cup to finish a latte",
  },
  {
    src: "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?auto=format&fit=crop&w=2400&q=85",
    alt: "A busy dining room under pendant lights, with the espresso board behind the counter",
  },
];

/** The About mosaic - four tiles, deliberately uneven. */
const MOSAIC = {
  // Landscape-native: the lead tile is wider than it is tall at most
  // breakpoints, and a portrait crop drops its subject out of frame.
  wide: {
    src: "https://images.unsplash.com/photo-1503481766315-7a586b20f66d?auto=format&fit=crop&w=1600&q=85",
    alt: "A cappuccino with rosetta art resting on dark wood",
  },
  tall: {
    src: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=1000&q=85",
    alt: "An iced latte in a tall glass, the milk still swirling",
  },
  small: {
    src: "https://images.unsplash.com/photo-1521302080334-4bebac2763a6?auto=format&fit=crop&w=1000&q=85",
    alt: "A glass cup of black coffee casting a hard shadow in daylight",
  },
  bread: {
    src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=85",
    alt: "Three rustic loaves fresh from the bakery",
  },
};

const ROOM_IMAGE =
  "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85";
const COUNTER_IMAGE =
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85";
const TABLES_IMAGE =
  "https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=1200&q=85";

/** One cell of the About mosaic. Sizing comes from the caller's grid spans. */
function MosaicTile({
  src,
  alt,
  className,
  sizes = "(min-width: 640px) 25vw, 50vw",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

/**
 * A photo cell in the checkerboard. Square from `sm` up, but a landscape strip
 * on a phone - a 160px square is too small to be worth showing.
 */
function PhotoTile({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-16/10 sm:aspect-square">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover"
      />
    </div>
  );
}

/**
 * A content cell matching PhotoTile's footprint so the two alternate into an
 * even grid. On a phone it drops the square and takes its natural height -
 * forcing a square there clips the copy.
 */
function InfoTile({
  label,
  tone = "light",
  children,
}: {
  label: string;
  tone?: "light" | "dark";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-center px-6 py-10 sm:aspect-square sm:p-6 lg:p-8",
        tone === "light" ? "bg-canvas-sunk" : "bg-shell",
      )}
    >
      {/* The mid-brown accent has too little contrast on espresso, so the dark
          tile steps up to the pale end of the same family. */}
      <p className={cn("eyebrow", tone === "light" ? "text-accent" : "text-accent-line")}>
        {label}
      </p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

// Reads the live menu and the session, so it is dynamic by nature. Stating it
// explicitly also decouples the production build from database availability -
// without this, next build tries to prerender this page and fails in CI or a
// container where no database is reachable.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Real menu data, not a hardcoded showcase - if the cafe changes the menu,
  // the landing page changes with it, and an empty menu simply drops the
  // section rather than showing placeholder items.
  const categories = await getPublicMenu();
  const serving = categories.flatMap((category) => category.menuItems).slice(0, 6);

  return (
    <>
      <SiteHeader overlay />

      <main id="main" className="flex-1">
        {/* Hero: one image, one headline, one action. */}
        {/* flex-col, not the default row: as a row the content child keeps its
            intrinsic width and pushes the document wider than a phone. */}
        <section className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden text-center">
          {/* The slider owns the images and the scrims, so its controls can sit
              above them without this page managing the stacking order. */}
          <HeroSlider slides={HERO_SLIDES} />

          {/* Sized against viewport HEIGHT, not width. A laptop is wide but
              short, so width breakpoints alone push the CTA below the fold;
              every clamp below is driven by vh so the whole stack shrinks to
              fit the screen it is actually on. */}
          <div className="relative z-10 w-full max-w-3xl px-6 py-[clamp(2.5rem,7vh,6rem)]">
            {/* Mixed vh + vw so a wide-but-short laptop gets a crest and
                headline with real presence rather than phone-sized type, while
                the vh term still keeps the whole stack inside a short screen.
                The underscores are Tailwind's escape for the spaces CSS
                requires around `+` inside clamp(). */}
            <BrandEmblem className="mx-auto w-[clamp(6.5rem,13vh_+_3vw,15rem)] text-white" />

            <h1 className="mx-auto mt-[clamp(1.5rem,4vh,3.5rem)] max-w-[16ch] font-display text-[clamp(2rem,4.6vh_+_1.2vw,4.25rem)] leading-[1.05] text-balance text-white">
              Slow mornings, strong coffee.
            </h1>
            <p className="mx-auto mt-[clamp(0.875rem,2.2vh,1.75rem)] max-w-lg text-[clamp(0.95rem,2vh,1.25rem)] leading-relaxed text-pretty text-white/85">
              Ground to order and poured all day. Whatever is on the counter right now is on the
              menu.
            </p>
            <Link
              href="/menu"
              className={buttonClasses("inverse", "lg", "mt-[clamp(1.5rem,3.4vh,2.75rem)]")}
            >
              View the menu
            </Link>
          </div>
        </section>

        {/* About: centred statement over an uneven photo mosaic. */}
        <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-accent">About</p>
            <h2 className="mt-6 font-display text-4xl leading-[1.1] text-balance text-ink sm:text-5xl">
              A room worth staying in.
            </h2>

            <Ornament className="my-8" />

            <p className="text-[17px] leading-relaxed text-pretty text-ink-soft">
              Good light, unhurried service, and a counter you can talk across. Come for the coffee
              — stay because nobody is waiting for your table.
            </p>
          </div>

          {/* Two columns on a phone, four on desktop, with the lead tile taking
              a 2x2 block so the grid never reads as an even row of thumbnails. */}
          {/* Row height steps up with the viewport - a fixed 13rem makes the
              two-row lead tile absurdly tall and narrow on a tablet. */}
          <div className="mt-14 grid grid-cols-2 gap-3 sm:auto-rows-[9rem] sm:grid-cols-4 lg:auto-rows-[13rem]">
            <MosaicTile
              {...MOSAIC.wide}
              className="col-span-2 aspect-4/3 sm:row-span-2 sm:aspect-auto"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
            <MosaicTile {...MOSAIC.tall} className="aspect-square sm:aspect-auto" />
            <MosaicTile {...MOSAIC.small} className="aspect-square sm:aspect-auto" />
            <MosaicTile
              {...MOSAIC.bread}
              className="col-span-2 aspect-2/1 sm:aspect-auto"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          </div>
        </section>

        {/* Serving today: live from the database, styled as a printed menu. */}
        {serving.length > 0 && (
          <section className="border-t border-line bg-surface">
            <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
                <div>
                  <p className="eyebrow text-accent">At the counter</p>
                  <h2 className="mt-6 font-display text-4xl text-ink sm:text-5xl">Serving today</h2>
                </div>

                <Link
                  href="/menu"
                  className="group inline-flex items-center gap-2 border-b border-line-strong pb-1 text-sm text-ink transition-colors hover:border-ink"
                >
                  Full menu
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </div>

              <ul className="mt-14 grid gap-x-16 gap-y-9 sm:grid-cols-2">
                {serving.map((item) => (
                  <li key={item.id}>
                    <div className="flex items-baseline gap-3">
                      <h3 className="font-display text-xl text-ink">{item.name}</h3>
                      {/* Dotted leader - the one piece of menu typography worth borrowing. */}
                      <span
                        aria-hidden
                        className="mb-1.5 h-px flex-1 border-b border-dotted border-line-strong"
                      />
                      <span className="text-sm text-ink-soft tabular">
                        {formatPrice(item.priceCents)}
                      </span>
                    </div>
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        {item.description}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Checkerboard: photo tiles alternating with information panels, so the
            practical details arrive as part of the imagery rather than as a
            block of text after it. Full-bleed - no container padding. */}
        <section aria-labelledby="visit-heading" className="border-t border-line">
          <h2 id="visit-heading" className="sr-only">
            Visiting ServeFlow
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <PhotoTile
              src={ROOM_IMAGE}
              alt="The dining room, with plants, low chairs and a long counter"
            />

            <InfoTile label="Hours">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-ink-muted">Mon – Fri</dt>
                  <dd className="mt-0.5 text-base text-ink tabular">7:00 – 18:00</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Sat – Sun</dt>
                  <dd className="mt-0.5 text-base text-ink tabular">8:00 – 17:00</dd>
                </div>
              </dl>
            </InfoTile>

            <PhotoTile
              src={COUNTER_IMAGE}
              alt="Three cappuccinos on dark saucers among potted plants"
            />

            {/* The one dark cell. Placed fourth rather than last so it doesn't
                run straight into the espresso footer below. */}
            <InfoTile label="The menu" tone="dark">
              <p className="font-display text-xl leading-snug sm:text-2xl text-shell-ink">
                Everything we are serving today.
              </p>
              <Link
                href="/menu"
                className="group mt-5 inline-flex items-center gap-2 border-b border-shell-line pb-1 text-sm text-shell-ink transition-colors hover:border-accent"
              >
                View the menu
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </InfoTile>

            <PhotoTile
              src={TABLES_IMAGE}
              alt="The menu board and bicycles against a concrete wall in the front room"
            />

            <InfoTile label="Visit">
              <p className="font-display text-xl leading-snug sm:text-2xl text-ink">Dine in or take away.</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                No booking and no queue system. Come in, order at the counter, find a seat.
              </p>
            </InfoTile>
          </div>
        </section>

        {/* Find us: address, phone and email. Hours deliberately stay in the
            checkerboard above rather than being repeated here. */}
        <section className="border-t border-line bg-surface">
          <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow text-accent">Find us</p>
              <h2 className="mt-6 font-display text-4xl leading-[1.1] text-balance text-ink sm:text-5xl">
                Where to find the counter.
              </h2>
              <Ornament className="my-8" />
            </div>

            <div className="mx-auto grid max-w-4xl gap-10 sm:grid-cols-3 sm:gap-8">
              <div>
                <h3 className="eyebrow flex items-center gap-2 text-ink">
                  <MapPin aria-hidden className="size-4 text-accent" strokeWidth={1.75} />
                  Address
                </h3>
                {/* <address> is the correct element here; browsers italicise it
                    by default, which the design does not want. */}
                <address className="mt-4 text-[15px] leading-relaxed text-ink-soft not-italic">
                  {CAFE.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <a
                  href={CAFE_MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-4 inline-flex items-center gap-2 border-b border-line-strong pb-1 text-sm text-ink transition-colors hover:border-ink"
                >
                  Get directions
                  <ExternalLink aria-hidden className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>

              <div>
                <h3 className="eyebrow flex items-center gap-2 text-ink">
                  <Phone aria-hidden className="size-4 text-accent" strokeWidth={1.75} />
                  Telephone
                </h3>
                <p className="mt-4">
                  <a
                    href={`tel:${CAFE.phoneDial}`}
                    className="rounded text-[15px] text-ink-soft tabular transition-colors hover:text-ink"
                  >
                    {CAFE.phoneDisplay}
                  </a>
                </p>
              </div>

              <div>
                <h3 className="eyebrow flex items-center gap-2 text-ink">
                  <Mail aria-hidden className="size-4 text-accent" strokeWidth={1.75} />
                  Email
                </h3>
                <p className="mt-4">
                  <a
                    href={`mailto:${CAFE.email}`}
                    className="rounded text-[15px] break-words text-ink-soft transition-colors hover:text-ink"
                  >
                    {CAFE.email}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
