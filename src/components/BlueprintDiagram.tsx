interface BlueprintDiagramProps {
  bodyHex: string;
}

export function BlueprintDiagram({ bodyHex }: BlueprintDiagramProps) {
  return (
    <div className="bg-[#F4F6F9] border border-[#D5DCE4] rounded-lg p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D5DCE4]">
        <div>
          <span className="font-mono text-xs text-[#4F5652] block">Orthographic Reference</span>
          <h3 className="text-lg font-semibold text-[#111315]">Side &amp; Plan Proportions</h3>
        </div>
        <span className="font-mono text-xs text-[#4F5652] tabular-nums">Scale 1:40 · Est. Width</span>
      </div>

      {/* Side Profile SVG */}
      <div className="space-y-2">
        <span className="font-mono text-[11px] text-[#4F5652] block">Side Elevation · 12.7 ft (3.86 m) × 5.9 ft (1.80 m)</span>
        <svg
          viewBox="0 0 560 215"
          className="w-full h-auto bg-white border border-[#D5DCE4] rounded-md"
          role="img"
          aria-label="Side elevation orthographic drawing showing 44 inch wheels, V-sill frame, and 12.7 ft length"
        >
          {/* Ground datum */}
          <line x1="28" y1="175" x2="532" y2="175" stroke="#CBD5E1" strokeWidth="1" />

          {/* Dimension line: Overall Length */}
          <line x1="68" y1="196" x2="492" y2="196" stroke="#4F5652" strokeWidth="1" />
          <line x1="68" y1="188" x2="68" y2="202" stroke="#4F5652" strokeWidth="1" />
          <line x1="492" y1="188" x2="492" y2="202" stroke="#4F5652" strokeWidth="1" />
          <text x="280" y="192" textAnchor="middle" className="fill-[#111315] font-mono text-[10px]">
            12.7 ft (3.86 m) Overall Length
          </text>

          {/* Dimension line: Overall Height */}
          <line x1="514" y1="38" x2="514" y2="175" stroke="#4F5652" strokeWidth="1" />
          <line x1="508" y1="38" x2="520" y2="38" stroke="#4F5652" strokeWidth="1" />
          <line x1="508" y1="175" x2="520" y2="175" stroke="#4F5652" strokeWidth="1" />
          <text x="524" y="110" className="fill-[#111315] font-mono text-[10px]">
            5.9 ft
          </text>

          {/* Chassis tub & rocker pod */}
          <polygon
            points="168,125 362,125 374,142 182,142"
            fill="#202224"
          />

          {/* Roof canopy & olive sail */}
          <polygon
            points="196,95 256,48 358,48 380,78 345,112 325,112 325,58 258,58 205,100"
            fill="#3B422E"
          />
          <polygon
            points="324,120 368,90 384,78 354,54 324,54"
            fill="#3B422E"
          />

          {/* Roof intake scoop */}
          <polygon
            points="302,48 378,48 375,42 344,42 330,36 304,36"
            fill="#202224"
          />

          {/* Body spine / hood / V-sill */}
          <polygon
            points="116,96 200,90 236,120 326,120 374,80 482,82 480,92 384,92 332,128 228,128 192,98 116,104"
            fill={bodyHex}
          />

          {/* Front & rear suspension A-arms */}
          <line x1="168" y1="112" x2="124" y2="122" stroke="#94A3B8" strokeWidth="3" />
          <line x1="184" y1="132" x2="124" y2="132" stroke="#94A3B8" strokeWidth="3" />
          <line x1="340" y1="132" x2="432" y2="126" stroke="#94A3B8" strokeWidth="3" />

          {/* Front 44" Tire */}
          <circle cx="124" cy="126" r="49" fill="#111214" />
          <circle cx="124" cy="126" r="23" fill="#202224" stroke="#475569" strokeWidth="1.5" />

          {/* Rear 44" Tire */}
          <circle cx="432" cy="126" r="49" fill="#111214" />
          <circle cx="432" cy="126" r="23" fill="#202224" stroke="#475569" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Top Plan View SVG */}
      <div className="space-y-2">
        <span className="font-mono text-[11px] text-[#4F5652] block">Plan View · 7.4 ft (2.25 m Est.) Width · 2-Seat Layout</span>
        <svg
          viewBox="0 0 560 190"
          className="w-full h-auto bg-white border border-[#D5DCE4] rounded-md"
          role="img"
          aria-label="Top plan orthographic drawing showing wide 7.4 ft stance and dual seating"
        >
          {/* Width dimension line */}
          <line x1="48" y1="18" x2="48" y2="172" stroke="#4F5652" strokeWidth="1" />
          <line x1="42" y1="18" x2="54" y2="18" stroke="#4F5652" strokeWidth="1" />
          <line x1="42" y1="172" x2="54" y2="172" stroke="#4F5652" strokeWidth="1" />
          <text x="58" y="98" className="fill-[#111315] font-mono text-[10px]">
            7.4 ft
          </text>

          {/* Axles */}
          <rect x="132" y="34" width="10" height="122" fill="#64748B" />
          <rect x="418" y="34" width="10" height="122" fill="#64748B" />

          {/* 4 Tires */}
          <rect x="92" y="18" width="90" height="34" rx="8" fill="#111214" />
          <rect x="92" y="138" width="90" height="34" rx="8" fill="#111214" />
          <rect x="378" y="18" width="90" height="34" rx="8" fill="#111214" />
          <rect x="378" y="138" width="90" height="34" rx="8" fill="#111214" />

          {/* Main Body & Hood */}
          <polygon
            points="126,64 210,54 378,54 476,62 476,128 378,136 210,136 126,126"
            fill={bodyHex}
          />
          <rect x="218" y="58" width="152" height="74" rx="6" fill="#3B422E" />
          <rect x="314" y="74" width="66" height="42" rx="4" fill="#202224" />

          {/* Dual Tan Seats inside Cab */}
          <rect x="242" y="66" width="38" height="24" rx="4" fill="#B3885B" />
          <rect x="242" y="100" width="38" height="24" rx="4" fill="#B3885B" />
        </svg>
      </div>
    </div>
  );
}
