import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface SiteHeaderProps {
  onReserveClick: () => void;
}

const NAV_ITEMS = [
  { label: '3D Explorer', href: '#explorer' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Build Spec', href: '#build-spec' },
  { label: 'Field Proof', href: '#field-proof' },
];

export function SiteHeader({ onReserveClick }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-[#D5DCE4]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#111315] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#877355]"
        >
          Kestrel Recon
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4F5652]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#111315] underline-offset-4 hover:underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#877355]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReserveClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#877355] rounded-md hover:bg-[#705E44] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#877355]"
          >
            Reserve Build Slot
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#D5DCE4] text-[#111315] bg-[#F4F6F9] hover:bg-[#E6ECF2] transition-colors duration-150 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#D5DCE4] bg-white px-6 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-2.5 text-sm font-medium text-[#111315] border-b border-[#D5DCE4]/70 last:border-b-0 whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onReserveClick();
              }}
              className="mt-3 w-full py-2.5 px-4 text-sm font-medium text-white bg-[#877355] rounded-md hover:bg-[#705E44] transition-colors whitespace-nowrap cursor-pointer"
            >
              Reserve Build Slot
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
