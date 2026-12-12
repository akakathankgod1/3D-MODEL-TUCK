import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from './components/SiteHeader';
import { BuggyViewport3D, type ViewportEnvironment } from './components/BuggyViewport3D';
import { BlueprintDiagram } from './components/BlueprintDiagram';
import { ReservationForm } from './components/ReservationForm';
import {
  ENGINEERING_SYSTEMS,
  FIELD_METRICS,
  FINISH_OPTIONS,
  HERO_BENCHMARKS,
  PALETTE_SWATCHES,
  SPEC_CATEGORIES,
  TESTIMONIALS,
} from './data/vehicleData';

export default function App() {
  const [selectedFinishId, setSelectedFinishId] = useState<string>(FINISH_OPTIONS[0].id);
  const [environment, setEnvironment] = useState<ViewportEnvironment>('snow');
  const [driveActive, setDriveActive] = useState<boolean>(false);
  const [activeSpecTab, setActiveSpecTab] = useState<string>(SPEC_CATEGORIES[0].id);

  const selectedFinish =
    FINISH_OPTIONS.find((item) => item.id === selectedFinishId) ?? FINISH_OPTIONS[0];
  const activeSpecCategory =
    SPEC_CATEGORIES.find((cat) => cat.id === activeSpecTab) ?? SPEC_CATEGORIES[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLaunchDrive = () => {
    setEnvironment('snow');
    setDriveActive(true);
    scrollToSection('explorer');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#111315]">
      <SiteHeader onReserveClick={() => scrollToSection('reserve')} />

      <main className="flex-1">
        {/* Hero Split with Interactive 3D Viewport + 4-Column Spec Strip */}
        <section id="explorer" className="pt-10 pb-16 lg:pt-14 lg:pb-24 bg-[#F4F6F9]/55">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left Proposition & Live Finish Selector */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-7 py-1">
                <div className="space-y-4">
                  <p className="font-mono text-xs text-[#4F5652] tracking-wide">
                    Kestrel Mobility · 44-Inch All-Terrain Recon
                  </p>
                  <h1 className="text-[clamp(2.25rem,3.8vw,3.35rem)] leading-[1.06] font-semibold tracking-tight text-[#111315] text-balance">
                    Zero-overhang traction built for steep snow and rock.
                  </h1>
                  <p className="text-base text-[#4F5652] leading-relaxed">
                    Spin the interactive 3D chassis, switch between alpine snow hills and white
                    studio lighting, or press Drive to test independent 4-wheel suspension with
                    WASD or arrow keys.
                  </p>
                </div>

                {/* Live 3D Finish Swatch Switcher */}
                <div className="space-y-2.5 pt-2 border-t border-[#D5DCE4]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#111315]">Body Finish</span>
                    <span className="font-mono text-xs text-[#4F5652]">
                      {selectedFinish.name} · {selectedFinish.hex}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Body finish color">
                    {FINISH_OPTIONS.map((finish) => {
                      const active = finish.id === selectedFinishId;
                      return (
                        <button
                          key={finish.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={finish.name}
                          onClick={() => setSelectedFinishId(finish.id)}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#877355] ${
                            active
                              ? 'bg-white border-[#111315]'
                              : 'bg-white/70 border-[#D5DCE4] hover:border-[#111315]/40'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-sm border border-[#111315]/20 shrink-0"
                            style={{ backgroundColor: finish.hex }}
                            aria-hidden="true"
                          />
                          <span className="text-[11px] font-medium text-[#111315] truncate">
                            {finish.name.split(' ').slice(-1)[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#4F5652]">{selectedFinish.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={handleLaunchDrive}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#877355] rounded-md hover:bg-[#705E44] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#877355]"
                  >
                    <span>{driveActive ? 'Driving on Snow Hills' : 'Drive on Snow Hills'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#build-spec"
                    className="py-2 text-sm font-medium text-[#111315] hover:text-[#877355] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    Inspect Build Spec
                  </a>
                </div>
              </div>

              {/* Right Interactive 3D Viewport */}
              <div className="lg:col-span-7">
                <BuggyViewport3D
                  bodyHex={selectedFinish.hex}
                  secondaryHex={selectedFinish.secondaryHex}
                  environment={environment}
                  onEnvironmentChange={setEnvironment}
                  driveActive={driveActive}
                  onDriveActiveChange={setDriveActive}
                />
              </div>
            </div>

            {/* Full-Width 4-Column Spec Benchmark Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#D5DCE4] rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#D5DCE4]">
              {HERO_BENCHMARKS.map((item) => (
                <div key={item.label} className="p-5 lg:p-6 space-y-1">
                  <span className="text-xs text-[#4F5652] block">{item.label}</span>
                  <span className="font-mono text-2xl font-semibold text-[#111315] tabular-nums block">
                    {item.value}
                  </span>
                  <span className="text-xs text-[#4F5652] block">{item.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Engineering Architecture Bento Grid */}
        <section id="architecture" className="py-20 lg:py-28 border-t border-[#D5DCE4] bg-white">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="font-mono text-xs text-[#4F5652]">Chassis Architecture</p>
                <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#111315] text-balance">
                  Every structural beam earns its weight in ground clearance
                </h2>
              </div>
              <p className="text-sm text-[#4F5652] max-w-md leading-relaxed">
                Designed around 44-inch directional tires, the open V-sill frame eliminates fragile
                bumpers and exposes long-travel steel wishbones for rapid trail inspection.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {ENGINEERING_SYSTEMS.map((sys) => (
                <article
                  key={sys.number}
                  className={`${
                    sys.span === 'wide' ? 'lg:col-span-2' : 'lg:col-span-1'
                  } bg-[#F4F6F9] border border-[#D5DCE4] rounded-lg p-6 lg:p-8 flex flex-col justify-between gap-6`}
                >
                  <div className="space-y-3">
                    <span className="font-mono text-xs font-semibold text-[#877355] block">
                      {sys.number}.
                    </span>
                    <h3 className="text-xl lg:text-2xl font-semibold tracking-tight text-[#111315]">
                      {sys.title}
                    </h3>
                    <p className="text-sm text-[#4F5652] leading-relaxed max-w-2xl">
                      {sys.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#D5DCE4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#111315] tabular-nums">
                      {sys.metric}
                    </span>
                    <span className="text-xs text-[#4F5652]">{sys.detail}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Full Build Specification, Blueprint & Color Palette */}
        <section id="build-spec" className="py-20 lg:py-28 border-t border-[#D5DCE4] bg-[#F4F6F9]/55">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[#4F5652]">Full Build Specification</p>
                <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#111315] text-balance">
                  Dimensions, running gear, and surface finishes
                </h2>
              </div>

              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#D5DCE4] rounded-md self-start md:self-auto"
                role="tablist"
                aria-label="Specification categories"
              >
                {SPEC_CATEGORIES.map((cat) => {
                  const active = cat.id === activeSpecTab;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveSpecTab(cat.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#111315] text-white'
                          : 'text-[#4F5652] hover:text-[#111315]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Tabular Build Spec Table */}
              <div className="lg:col-span-7 bg-white border border-[#D5DCE4] rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-[#D5DCE4] flex items-center justify-between gap-4">
                  <h3 className="text-base font-semibold text-[#111315]">
                    {activeSpecCategory.label}
                  </h3>
                  <span className="font-mono text-xs text-[#4F5652]">
                    Est. denotes inferred hidden dimensions
                  </span>
                </div>

                <div className="divide-y divide-[#D5DCE4]">
                  {activeSpecCategory.rows.map((row) => (
                    <div
                      key={row.parameter}
                      className="px-6 py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                    >
                      <div className="sm:col-span-4">
                        <span className="text-sm font-medium text-[#111315]">
                          {row.parameter}
                        </span>
                        {row.estimated && (
                          <span className="ml-2 font-mono text-[11px] text-[#877355]">Est.</span>
                        )}
                      </div>
                      <div className="sm:col-span-4 font-mono text-sm font-medium text-[#111315] tabular-nums">
                        {row.imperial} · {row.metric}
                      </div>
                      <div className="sm:col-span-4 text-xs text-[#4F5652] leading-relaxed">
                        {row.notes}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Orthographic SVG Blueprint */}
              <div className="lg:col-span-5">
                <BlueprintDiagram bodyHex={selectedFinish.hex} />
              </div>
            </div>

            {/* Exact Material Hex Palette */}
            <div className="bg-white border border-[#D5DCE4] rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#D5DCE4]">
                <h3 className="text-base font-semibold text-[#111315]">
                  Reference Material &amp; Color Specification
                </h3>
                <span className="font-mono text-xs text-[#4F5652]">
                  Sampled surface values applied to 3D PBR materials
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PALETTE_SWATCHES.map((swatch) => (
                  <div
                    key={swatch.hex}
                    className="flex items-start gap-3.5 p-3.5 bg-[#F4F6F9] border border-[#D5DCE4] rounded-md"
                  >
                    <span
                      className="w-9 h-9 rounded border border-[#111315]/15 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#111315] truncate">
                          {swatch.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#4F5652] shrink-0">
                          {swatch.hex}
                        </span>
                      </div>
                      <span className="text-xs text-[#4F5652] block">{swatch.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Field Validation & Operator Proof */}
        <section id="field-proof" className="py-20 lg:py-24 border-t border-[#D5DCE4] bg-white">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-12">
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-xs text-[#4F5652]">Winter &amp; High-Desert Validation</p>
              <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#111315] text-balance">
                Tested across wind-packed snow and boulder fields
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border border-[#D5DCE4] rounded-lg bg-[#F4F6F9] divide-y md:divide-y-0 md:divide-x divide-[#D5DCE4]">
              {FIELD_METRICS.map((item) => (
                <div key={item.label} className="p-6 space-y-1.5">
                  <span className="text-xs text-[#4F5652] block">{item.label}</span>
                  <span className="font-mono text-3xl font-semibold text-[#111315] tabular-nums block">
                    {item.value}
                  </span>
                  <span className="text-xs text-[#4F5652] block">{item.detail}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.id}
                  className="bg-[#F4F6F9] border border-[#D5DCE4] rounded-lg p-6 lg:p-8 flex flex-col justify-between gap-6"
                >
                  <blockquote className="text-base text-[#111315] leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="pt-4 border-t border-[#D5DCE4] space-y-0.5">
                    <span className="text-sm font-semibold text-[#111315] block">
                      {item.author}
                    </span>
                    <span className="text-xs text-[#4F5652] block">
                      {item.role} · {item.organization}
                    </span>
                    <span className="font-mono text-[11px] text-[#4F5652] block pt-1">
                      Trial Site: {item.testSite}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Build Allocation & Lead Capture */}
        <section id="reserve" className="py-20 lg:py-28 border-t border-[#D5DCE4] bg-[#F4F6F9]/55">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <p className="font-mono text-xs text-[#4F5652]">Build Allocation</p>
                  <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#111315] text-balance">
                    Configure your chassis or schedule a winter test drive
                  </h2>
                  <p className="text-base text-[#4F5652] leading-relaxed">
                    Each Kestrel Recon frame is assembled to order with your choice of satin
                    protective finish, tire tread profile, and auxiliary power pod configuration.
                  </p>
                </div>

                <div className="pt-4 border-t border-[#D5DCE4] space-y-2 text-sm text-[#4F5652]">
                  <p>
                    <span className="font-semibold text-[#111315]">Proving Grounds:</span>{' '}
                    Deschutes Basin, Oregon &amp; Tromsø Winter Track
                  </p>
                  <p>
                    <span className="font-semibold text-[#111315]">Direct Engineering Desk:</span>{' '}
                    <span className="font-mono">builds@kestrelmobility.com</span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ReservationForm
                  selectedFinishId={selectedFinishId}
                  onSelectFinishId={setSelectedFinishId}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#D5DCE4] bg-white py-10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="font-display text-base font-semibold text-[#111315] block">
              Kestrel Recon
            </span>
            <span className="text-xs text-[#4F5652] block">
              44-Inch All-Terrain Recon Chassis · Kestrel Mobility
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#4F5652]">
            <a href="#explorer" className="hover:text-[#111315] transition-colors">
              3D Explorer
            </a>
            <a href="#architecture" className="hover:text-[#111315] transition-colors">
              Architecture
            </a>
            <a href="#build-spec" className="hover:text-[#111315] transition-colors">
              Build Spec
            </a>
            <a href="#reserve" className="hover:text-[#111315] transition-colors">
              Reserve
            </a>
            <span className="text-[#4F5652]/80">© 2026 Kestrel Mobility</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
