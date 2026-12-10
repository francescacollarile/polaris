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
  // Le frecce stanno a metà della foto, non della card: la card con la
  // citazione è più alta e sposterebbe il centro verso il basso.
  const [active, setActive] = useState(0);
  const count = Children.count(children);
  const [arrowTop, setArrowTop] = useState<number | null>(null);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    const first = el.firstElementChild as HTMLElement | null;
    // foto in 4:5 → metà altezza = larghezza × 0,625, più il padding sopra
    if (first) {
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setActive(atEnd ? count - 1 : Math.round(el.scrollLeft / (first.offsetWidth + gap)));
    }
    if (first) setArrowTop(first.offsetTop + first.offsetWidth * 0.625);
  }, [count]);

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

  // Da PC la fila lascia ai lati uno spazio per le frecce, così stanno
  // accanto alle foto e non sopra.
  return (
    <div className="relative md:px-16">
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

      {/* Solo telefono: invito a scorrere + puntini di posizione. L'invito
          sparisce appena si e scorso la prima volta. */}
      <div className="mt-4 flex items-center justify-between md:hidden">
        <div className="flex gap-2" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === active ? "w-6 bg-gold-300" : "w-1.5 bg-ash/40",
              )}
            />
          ))}
        </div>
        <p
          aria-hidden="true"
          className={cn(
            "flex items-center gap-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-gold-200 transition-opacity duration-500",
            canPrev && "opacity-0",
          )}
        >
          Scorri
          <ChevronRight className="animate-nudge h-4 w-4" aria-hidden="true" />
        </p>
      </div>

      {arrowTop !== null && (
        <>
          <ArrowButton
            label="Risultato precedente"
            disabled={!canPrev}
            onClick={() => step(-1)}
            className="left-0"
            top={arrowTop}
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </ArrowButton>
          <ArrowButton
            label="Risultato successivo"
            disabled={!canNext}
            onClick={() => step(1)}
            className="right-0"
            top={arrowTop}
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </ArrowButton>
        </>
      )}
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  className,
  top,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  className: string;
  top: number;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{ top }}
      className={cn(
        // Solo da PC (md in su): su telefono si sfoglia col dito.
        "absolute z-10 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-hairline-strong bg-ink-950/85 text-cream shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-[opacity,border-color,color] duration-300 md:grid",
        "hover:border-gold-600/60 hover:text-gold-200",
        // A inizio/fine fila la freccia di quel lato sparisce.
        "disabled:pointer-events-none disabled:opacity-0",
        className,
      )}
    >
      {children}
    </button>
  );
}
