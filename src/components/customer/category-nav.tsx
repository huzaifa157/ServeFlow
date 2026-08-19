"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type NavCategory = { id: string; name: string };

/** Header (5rem) + rail (~3.75rem) + breathing room. */
const STICKY_OFFSET_PX = 156;

/**
 * Sticky category rail with scroll-spy.
 *
 * Anchor clicks are handled in JS rather than left to the browser: the CSS
 * alternative needs `scroll-behavior: smooth` and `scroll-padding-top` on
 * `html`, and both are global - they would animate every navigation and offset
 * focus scrolling on every other page in the app. Doing it here keeps the
 * behaviour where it belongs, and the href stays a real anchor so the links
 * still work with JavaScript disabled.
 *
 * Solid background rather than a translucent blur - the brief rules out
 * glassmorphism, and menu text scrolling underneath a frosted bar is hard to
 * read anyway.
 */
export function CategoryNav({ categories }: { categories: NavCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const railRef = useRef<HTMLDivElement>(null);
  // Set on click so the observer cannot argue with a deliberate choice while
  // the smooth scroll is still travelling.
  const lockUntil = useRef(0);

  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(`category-${category.id}`))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return;

        // Several sections can intersect the band at once; the topmost one is
        // the one the reader is actually looking at.
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) setActive(visible[0].target.id.replace("category-", ""));
      },
      // A band across the middle of the viewport, so the active chip changes
      // when a section reaches reading position - not when it first appears.
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sections.forEach((section) => observer.observe(section));

    // The last section on a short page can never reach the middle of the
    // viewport, so the observer alone would leave it permanently inactive.
    // Reaching the bottom of the document means you are looking at it.
    const onScroll = () => {
      if (Date.now() < lockUntil.current) return;
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (atBottom) setActive(categories[categories.length - 1].id);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [categories]);

  // On a phone the rail scrolls horizontally, so the active chip can end up
  // off-screen. `block: "nearest"` keeps this from scrolling the page too.
  useEffect(() => {
    const chip = railRef.current?.querySelector(`[data-category="${active}"]`);
    if (!chip) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    chip.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: reduce ? "auto" : "smooth",
    });
  }, [active]);

  if (categories.length === 0) return null;

  return (
    <nav
      aria-label="Menu categories"
      className="sticky top-20 z-30 border-b border-line bg-canvas"
    >
      <div
        ref={railRef}
        className="no-scrollbar mx-auto flex max-w-5xl gap-1.5 overflow-x-auto px-6 py-3"
      >
        {categories.map((category) => {
          const isActive = category.id === active;
          return (
            <a
              key={category.id}
              href={`#category-${category.id}`}
              data-category={category.id}
              aria-current={isActive ? "true" : undefined}
              onClick={(event) => {
                // Respond immediately: on a short page the target section may
                // never reach the observer's band, and the chip would otherwise
                // stay stubbornly on the previous category.
                lockUntil.current = Date.now() + 900;
                setActive(category.id);

                const section = document.getElementById(`category-${category.id}`);
                if (!section) return; // let the browser handle the anchor

                event.preventDefault();
                const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({
                  top: section.getBoundingClientRect().top + window.scrollY - STICKY_OFFSET_PX,
                  behavior: reduce ? "auto" : "smooth",
                });
                // Keep the URL shareable without letting the browser do its own
                // jump on top of ours.
                history.replaceState(null, "", `#category-${category.id}`);
              }}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:bg-canvas-sunk hover:text-ink",
              )}
            >
              {category.name}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
