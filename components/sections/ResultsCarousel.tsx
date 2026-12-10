"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Fila orizzontale scorrevole: su telefono si sfoglia col dito, su PC con
 * le frecce (una card alla volta) o con la rotellina/trackpad.
 */
export function ResultsCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = trackRef.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: dir * (first.offsetWidth + gap), behavior: "smooth" });
  };

  return (
    <div className="relative">
      <ul
        ref={trackRef}
        aria-label="Risultati degli allievi"
        className="-mx-5 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 pt-2 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <li className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3*1.25rem)/4)]">
            {child}
          </li>
        ))}
      </ul>

      <div className="mt-6 hidden justify-end gap-3 md:flex">
        <ArrowButton label="Risultato precedente" disabled={!canPrev} onClick={() => step(-1)}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </ArrowButton>
        <ArrowButton label="Risultato successivo" disabled={!canNext} onClick={() => step(1)}>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </ArrowButton>
      </div>
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid h-12 w-12 place-items-center rounded-full border border-hairline-strong bg-ink-950/70 text-cream backdrop-blur-sm transition-colors duration-300",
        "hover:border-gold-600/60 hover:text-gold-200",
        "disabled:cursor-default disabled:opacity-30 disabled:hover:border-hairline-strong disabled:hover:text-cream",
      )}
    >
      {children}
    </button>
  );
}
