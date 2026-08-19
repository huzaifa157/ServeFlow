"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type HeroSlide = { src: string; alt: string };

/**
 * The hero's background layer: a crossfading image slider that owns its own
 * scrims, so the arrow and dot controls can sit above them without the page
 * having to manage a stacking context for someone else's children.
 *
 * Autoplay is switched off entirely for `prefers-reduced-motion`, and the
 * listener stays attached so a user changing the OS setting mid-session is
 * respected without a reload.
 */
export function HeroSlider({
  slides,
  intervalMs = 6500,
}: {
  slides: HeroSlide[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setAutoplay(!query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!autoplay || slides.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), intervalMs);
    return () => window.clearInterval(id);
    // `index` is a dependency so a manual arrow press restarts the timer -
    // otherwise the next auto-advance could land a fraction of a second later.
  }, [autoplay, slides.length, intervalMs, index]);

  const go = useCallback(
    (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length),
    [slides.length],
  );

  return (
    <>
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          aria-hidden={i !== index}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000 ease-out",
            i === index ? "opacity-100" : "opacity-0",
          )}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority={i === 0}
            sizes="100vw"
            className="object-cover"
            // Driven inline rather than by a utility class so the drift lasts
            // exactly one slide plus the crossfade - it must not finish early
            // and leave the image sitting still.
            style={
              i === index && autoplay
                ? {
                    animationName: i % 2 === 0 ? "hero-pan-in" : "hero-pan-out",
                    animationDuration: `${intervalMs + 1500}ms`,
                    animationTimingFunction: "linear",
                    animationFillMode: "forwards",
                  }
                : undefined
            }
          />
        </div>
      ))}

      {/* Enough wash to hold white type, and no more - a heavier scrim greys
          out the photograph, which is the point of the hero. The top gradient
          only exists to buy the header contrast over pale backgrounds. */}
      <div aria-hidden className="absolute inset-0 bg-ink/40" />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-ink/45 via-transparent to-transparent"
      />

      {slides.length > 1 && (
        <>
          {/* Arrows are pointer-transparent except on the buttons themselves,
              so they never block selection of the headline behind them. */}
          <div className="pointer-events-none absolute inset-0 z-20 hidden items-center justify-between px-4 sm:flex">
            {(
              [
                { dir: -1, label: "Previous image", Icon: ChevronLeft },
                { dir: 1, label: "Next image", Icon: ChevronRight },
              ] as const
            ).map(({ dir, label, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => go(dir)}
                aria-label={label}
                className="pointer-events-auto inline-flex size-11 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-white"
              >
                <Icon aria-hidden className="size-7" strokeWidth={1.5} />
              </button>
            ))}
          </div>

          {/* Dots carry the whole job on mobile, where the arrows are hidden. */}
          <div className="absolute inset-x-0 bottom-[clamp(0.875rem,2.5vh,1.75rem)] z-20 flex justify-center gap-2.5">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1} of ${slides.length}`}
                aria-current={i === index}
                className={cn(
                  "size-2 rounded-full transition-colors focus-visible:outline-white",
                  i === index ? "bg-white" : "bg-white/40 hover:bg-white/70",
                )}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
