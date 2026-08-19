import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { CAFE } from "@/lib/cafe";
import { Ornament } from "@/components/ui/ornament";
import { FooterCta } from "@/components/customer/footer-cta";

const FOOTER_IMAGE =
  "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=2400&q=80";

/**
 * A closing call to action rather than a link directory: full-bleed
 * photography, one centred line, one button.
 *
 * Synchronous by design. An earlier version read menu categories from the
 * database, which forced every page carrying the footer into dynamic
 * rendering; with no data dependency, pages are free to stay static.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="relative isolate overflow-hidden">
        {/* Purely atmospheric behind a heading that carries the meaning, so an
            empty alt is correct - announcing it would only add noise. */}
        <Image src={FOOTER_IMAGE} alt="" fill sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-ink/75" />

        <div className="relative mx-auto max-w-3xl px-6 py-24 text-center sm:py-32 lg:py-36">
          <h2 className="font-display text-2xl leading-tight tracking-[0.08em] text-balance text-white uppercase sm:text-4xl sm:tracking-[0.1em] lg:text-[2.6rem]">
            Come in and sit a while
          </h2>

          <Ornament tone="inverse" className="my-9" />

          <FooterCta />
        </div>
      </div>

      {/* Contact strip: the details people scroll to the bottom looking for. */}
      <div className="border-t border-shell-line bg-shell">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 text-sm text-shell-muted sm:flex-row sm:items-center sm:justify-between">
          <address className="flex items-center gap-2 not-italic">
            <MapPin aria-hidden className="size-4 shrink-0 text-accent-line" strokeWidth={1.75} />
            {CAFE.addressLines.join(", ")}
          </address>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={`tel:${CAFE.phoneDial}`}
              className="flex items-center gap-2 rounded tabular transition-colors hover:text-shell-ink"
            >
              <Phone aria-hidden className="size-4 shrink-0 text-accent-line" strokeWidth={1.75} />
              {CAFE.phoneDisplay}
            </a>
            <a
              href={`mailto:${CAFE.email}`}
              className="flex items-center gap-2 rounded transition-colors hover:text-shell-ink"
            >
              <Mail aria-hidden className="size-4 shrink-0 text-accent-line" strokeWidth={1.75} />
              {CAFE.email}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
