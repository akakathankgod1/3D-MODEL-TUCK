import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  ACOUSTIC_MATERIALS,
  OCTAVE_BANDS,
  ROOM_PRESETS,
  type AcousticMaterial,
  type RoomPreset,
} from '../data/studioData';

export interface AcousticConfigSummary {
  roomLabel: string;
  areaSqm: number;
  materialName: string;
  coveragePct: number;
  rt60Before: string;
  rt60After: string;
}

interface AcousticEstimatorProps {
  onApplyConfiguration: (config: AcousticConfigSummary) => void;
}

const COVERAGE_OPTIONS = [
  { label: '35% Coverage', value: 0.35 },
  { label: '50% Coverage', value: 0.5 },
  { label: '70% Coverage', value: 0.7 },
] as const;

export function AcousticEstimator({ onApplyConfiguration }: AcousticEstimatorProps) {
  const [selectedPreset, setSelectedPreset] = useState<RoomPreset>(ROOM_PRESETS[0]);
  const [areaSqm, setAreaSqm] = useState<number>(ROOM_PRESETS[0].defaultAreaSqm);
  const [selectedMaterial, setSelectedMaterial] = useState<AcousticMaterial>(ACOUSTIC_MATERIALS[0]);
  const [coverageRatio, setCoverageRatio] = useState<number>(0.5);

  const handlePresetChange = (preset: RoomPreset) => {
    setSelectedPreset(preset);
    setAreaSqm(preset.defaultAreaSqm);
  };

  const calculations = useMemo(() => {
    const volumeM3 = areaSqm * selectedPreset.ceilingHeightM;
    const widthM = Math.sqrt(areaSqm * 1.35);
    const lengthM = areaSqm / widthM;
    const wallAreaM2 = 2 * (widthM + lengthM) * selectedPreset.ceilingHeightM;
    const totalSurfaceM2 = 2 * areaSqm + wallAreaM2;

    // Sabine RT60 baseline: RT60 = 0.161 * V / (S * alpha_base)
    const baseAbsorption = Math.max(1, totalSurfaceM2 * selectedPreset.baselineAlpha);
    const rt60Before = Math.min(4.8, (0.161 * volumeM3) / baseAbsorption);

    // Treated panel area based on ceiling + upper wall treatable surface (~38% of total envelope)
    const treatableAreaM2 = Math.round(areaSqm * (coverageRatio + 0.18));
    const addedSabins = treatableAreaM2 * (selectedMaterial.nrc - selectedPreset.baselineAlpha);
    const treatedAbsorption = baseAbsorption + Math.max(2, addedSabins);
    const rt60After = Math.max(0.28, (0.161 * volumeM3) / treatedAbsorption);

    const reductionPct = Math.round(((rt60Before - rt60After) / rt60Before) * 100);
    const estimatedBudget = treatableAreaM2 * selectedMaterial.costPerSqm;

    return {
      volumeM3: Math.round(volumeM3),
      treatableAreaM2,
      rt60Before: rt60Before.toFixed(2),
      rt60After: rt60After.toFixed(2),
      targetRt60: selectedPreset.targetRt60.toFixed(2),
      reductionPct,
      estimatedBudget,
      withinTarget: rt60After <= selectedPreset.targetRt60 + 0.12,
    };
  }, [areaSqm, selectedPreset, selectedMaterial, coverageRatio]);

  // SVG octave-band chart geometry
  const chartWidth = 520;
  const chartHeight = 170;
  const padX = 36;
  const padY = 20;
  const plotW = chartWidth - padX * 2;
  const plotH = chartHeight - padY * 2;

  const points = selectedMaterial.octaveAbsorption.map((alpha, index) => {
    const x = padX + (index / (selectedMaterial.octaveAbsorption.length - 1)) * plotW;
    const y = padY + (1 - alpha) * plotH;
    return { x, y, alpha };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x},${padY + plotH} ${points
    .map((p) => `L ${p.x},${p.y}`)
    .join(' ')} L ${points[points.length - 1].x},${padY + plotH} Z`;

  return (
    <section
      id="acoustic-lab"
      className="py-20 lg:py-28 border-t border-[#D6D9D5] bg-[#FFFFFF]"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Controls */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <p className="font-mono text-xs tracking-wide text-[#4F5652]">
                Preliminary Sabine Room Sizing
              </p>
              <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight text-[#111315] text-balance">
                Interactive Reverberation Estimator
              </h2>
              <p className="text-base text-[#4F5652] leading-relaxed max-w-xl">
                Select a room typology, floor footprint, and timber or wool assembly to model
                projected RT60 decay times before commissioning a full 3D ray-tracing study.
              </p>
            </div>

            {/* Room typology selector */}
            <div className="space-y-2.5">
              <span className="block text-xs font-medium text-[#111315]">
                01. Room Typology
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Room typology">
                {ROOM_PRESETS.map((preset) => {
                  const active = preset.id === selectedPreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetChange(preset)}
                      className={`px-3 py-2.5 text-xs font-medium rounded-md border text-left transition-colors duration-150 whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] ${
                        active
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-[#F7F7F5] text-[#111315] border-[#D6D9D5] hover:border-[#111315]/40'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#4F5652]">{selectedPreset.description}</p>
            </div>

            {/* Floor area slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="room-area-slider" className="text-xs font-medium text-[#111315]">
                  02. Floor Footprint &amp; Volume
                </label>
                <span className="font-mono text-sm font-medium text-[#111315] tabular-nums">
                  {areaSqm} m² · {calculations.volumeM3.toLocaleString()} m³
                </span>
              </div>
              <input
                id="room-area-slider"
                type="range"
                min={40}
                max={1200}
                step={10}
                value={areaSqm}
                onChange={(e) => setAreaSqm(Number(e.target.value))}
                className="w-full h-2 bg-[#ECEEEB] rounded-lg appearance-none cursor-pointer accent-[#1E40AF]"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#4F5652] tabular-nums">
                <span>40 m²</span>
                <span>Ceiling height {selectedPreset.ceilingHeightM} m</span>
                <span>1,200 m²</span>
              </div>
            </div>

            {/* Acoustic Assembly selector */}
            <div className="space-y-2.5">
              <span className="block text-xs font-medium text-[#111315]">
                03. Primary Acoustic Assembly
              </span>
              <div className="space-y-2" role="radiogroup" aria-label="Primary acoustic assembly">
                {ACOUSTIC_MATERIALS.map((material) => {
                  const active = material.id === selectedMaterial.id;
                  return (
                    <button
                      key={material.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedMaterial(material)}
                      className={`w-full p-4 rounded-md border text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] ${
                        active
                          ? 'bg-[#F7F7F5] border-[#1E40AF]'
                          : 'bg-white border-[#D6D9D5] hover:border-[#111315]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm font-semibold text-[#111315]">
                          {material.name}
                        </span>
                        <span className="font-mono text-xs font-medium text-[#1E40AF] tabular-nums whitespace-nowrap shrink-0">
                          {material.nrc.toFixed(2)} NRC
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4F5652]">{material.composition}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Coverage ratio segmented selector */}
            <div className="space-y-2.5">
              <span className="block text-xs font-medium text-[#111315]">
                04. Surface Treatment Ratio
              </span>
              <div className="inline-flex p-1 bg-[#ECEEEB] rounded-md border border-[#D6D9D5] gap-1">
                {COVERAGE_OPTIONS.map((opt) => {
                  const active = coverageRatio === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCoverageRatio(opt.value)}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] ${
                        active
                          ? 'bg-white text-[#111315] shadow-xs'
                          : 'text-[#4F5652] hover:text-[#111315]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Readout & Octave Curve */}
          <div className="lg:col-span-6 bg-[#F7F7F5] border border-[#D6D9D5] rounded-lg p-6 lg:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D6D9D5]">
              <div>
                <p className="font-mono text-xs text-[#4F5652]">Projected Room Output</p>
                <h3 className="mt-1 text-xl font-semibold text-[#111315]">
                  {selectedPreset.label} · {areaSqm} m²
                </h3>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs text-[#4F5652] block">Target Profile</span>
                <span className="font-mono text-sm font-medium text-[#111315] tabular-nums">
                  ≤ {calculations.targetRt60} s ({calculations.withinTarget ? 'Within Target' : 'Add Coverage'})
                </span>
              </div>
            </div>

            {/* 4-cell KPI readout */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white border border-[#D6D9D5] rounded-md p-4">
                <span className="text-xs text-[#4F5652] block">Untreated RT60</span>
                <span className="mt-1.5 font-mono text-2xl font-medium text-[#111315] tabular-nums block">
                  {calculations.rt60Before}s
                </span>
              </div>
              <div className="bg-white border border-[#D6D9D5] rounded-md p-4">
                <span className="text-xs text-[#4F5652] block">Treated RT60</span>
                <span className="mt-1.5 font-mono text-2xl font-medium text-[#1E40AF] tabular-nums block">
                  {calculations.rt60After}s
                </span>
              </div>
              <div className="bg-white border border-[#D6D9D5] rounded-md p-4">
                <span className="text-xs text-[#4F5652] block">Decay Drop</span>
                <span className="mt-1.5 font-mono text-2xl font-medium text-[#111315] tabular-nums block">
                  -{calculations.reductionPct}%
                </span>
              </div>
              <div className="bg-white border border-[#D6D9D5] rounded-md p-4">
                <span className="text-xs text-[#4F5652] block">Panel Area</span>
                <span className="mt-1.5 font-mono text-2xl font-medium text-[#111315] tabular-nums block">
                  {calculations.treatableAreaM2} m²
                </span>
              </div>
            </div>

            {/* Octave-band absorption curve */}
            <div className="bg-white border border-[#D6D9D5] rounded-md p-5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#111315]">
                  Octave-Band Absorption Coefficient (α)
                </span>
                <span className="font-mono text-xs text-[#4F5652] tabular-nums">
                  Thickness {selectedMaterial.thicknessMm} mm
                </span>
              </div>

              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label={`Absorption curve for ${selectedMaterial.name} across 125 Hz to 4 kHz`}
              >
                {/* Horizontal grid lines */}
                {[0.25, 0.5, 0.75, 1].map((tick) => {
                  const y = padY + (1 - tick) * plotH;
                  return (
                    <g key={tick}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartWidth - padX}
                        y2={y}
                        stroke="#D6D9D5"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text
                        x={padX - 8}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-[#4F5652] font-mono text-[10px]"
                      >
                        {tick.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* Area fill */}
                <path d={areaPath} fill="#1E40AF" fillOpacity="0.08" />

                {/* Curve line */}
                <polyline
                  fill="none"
                  stroke="#1E40AF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />

                {/* Data nodes and labels */}
                {points.map((pt, idx) => (
                  <g key={OCTAVE_BANDS[idx]}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4"
                      fill="#FFFFFF"
                      stroke="#1E40AF"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      className="fill-[#111315] font-mono text-[10px] font-medium"
                    >
                      {pt.alpha.toFixed(2)}
                    </text>
                    <text
                      x={pt.x}
                      y={chartHeight - 2}
                      textAnchor="middle"
                      className="fill-[#4F5652] font-mono text-[10px]"
                    >
                      {OCTAVE_BANDS[idx]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Estimate summary + CTA */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#D6D9D5]">
              <div className="space-y-0.5">
                <span className="text-xs text-[#4F5652] block">
                  Indicative Supply &amp; Milling Estimate · Lead time {selectedMaterial.leadTimeWeeks} weeks
                </span>
                <span className="font-mono text-lg font-medium text-[#111315] tabular-nums">
                  ${calculations.estimatedBudget.toLocaleString()} – ${(Math.round(calculations.estimatedBudget * 1.18)).toLocaleString()} USD
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onApplyConfiguration({
                    roomLabel: selectedPreset.label,
                    areaSqm,
                    materialName: selectedMaterial.name,
                    coveragePct: Math.round(coverageRatio * 100),
                    rt60Before: `${calculations.rt60Before} s`,
                    rt60After: `${calculations.rt60After} s`,
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E40AF] rounded-md hover:bg-[#1D3A9E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
              >
                <span>Apply to Consultation</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
