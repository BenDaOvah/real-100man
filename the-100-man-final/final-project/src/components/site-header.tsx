"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Section } from "@/lib/types";

const NAV_ITEMS: { id: Section; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "men", label: "Meet Our Men" },
  { id: "book", label: "Book Now" },
  { id: "work", label: "Work With Us" },
];

export function SiteHeader({
  active,
  onNavigate,
}: {
  active: Section;
  onNavigate: (section: Section) => void;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function go(section: Section) {
    onNavigate(section);
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? "border-[#13241f]/10 bg-[#f7f4ec]/85 backdrop-blur-md"
          : "border-transparent bg-[#f7f4ec]"
      }`}
    >
      <div className="mx-auto flex min-h-[4.5rem] w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          onClick={() => go("home")}
          className="inline-flex items-center gap-2 font-display text-2xl tracking-[-0.04em] text-[#13241f]"
          aria-label="The $100 Man — home"
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#d9b15d] text-[#10201b]">
            $
          </span>
          The $100 Man
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                active === item.id
                  ? "bg-[#10201b] text-[#fcf8ed]"
                  : "text-[#53635d] hover:bg-[#e2e9de] hover:text-[#13241f]"
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => go("book")}
            className="ml-2 inline-flex items-center justify-center rounded-full bg-[#d9b15d] px-5 py-2.5 text-sm font-extrabold text-[#10201b] transition hover:-translate-y-0.5 hover:bg-[#eccb7d] active:scale-[0.97]"
          >
            Book Now
          </button>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="grid size-10 place-items-center rounded-full text-[#13241f] transition hover:bg-[#e2e9de] md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile nav */}
      {open && (
        <nav className="border-t border-[#13241f]/10 bg-[#f7f4ec] md:hidden">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
                  active === item.id
                    ? "bg-[#10201b] text-[#fcf8ed]"
                    : "text-[#53635d] hover:bg-[#e2e9de]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
