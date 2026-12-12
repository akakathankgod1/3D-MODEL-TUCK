import { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import type { CaseStudy } from '../data/studioData';
import { SafeImage } from './SafeImage';

interface CaseStudyModalProps {
  project: CaseStudy | null;
  onClose: () => void;
  onRequestSpec: (project: CaseStudy) => void;
}

export function CaseStudyModal({ project, onClose, onRequestSpec }: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111315]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-[#D6D9D5] rounded-lg shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-[#D6D9D5]">
          <div className="flex items-center gap-2 text-xs text-[#4F5652] font-mono">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#D6D9D5] text-[#111315] hover:bg-[#ECEEEB] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 lg:p-8 space-y-6">
          <div className="overflow-hidden rounded-md border border-[#D6D9D5]">
            <SafeImage
              src={project.image}
              alt={project.imageAlt}
              className="w-full aspect-[4/3] object-cover"
            />
          </div>

          <div className="space-y-2">
            <h3
              id="case-study-modal-title"
              className="text-2xl lg:text-3xl font-semibold tracking-tight text-[#111315]"
            >
              {project.title}
            </h3>
            <p className="text-base text-[#4F5652] leading-relaxed">{project.summary}</p>
          </div>

          {/* Acoustic metrics strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#F7F7F5] border border-[#D6D9D5] rounded-md p-3.5">
              <span className="text-xs text-[#4F5652] block">Area Treated</span>
              <span className="mt-1 font-mono text-lg font-medium text-[#111315] tabular-nums block">
                {project.areaSqm} m²
              </span>
            </div>
            <div className="bg-[#F7F7F5] border border-[#D6D9D5] rounded-md p-3.5">
              <span className="text-xs text-[#4F5652] block">Before RT60</span>
              <span className="mt-1 font-mono text-lg font-medium text-[#111315] tabular-nums block">
                {project.rt60Before}
              </span>
            </div>
            <div className="bg-[#F7F7F5] border border-[#D6D9D5] rounded-md p-3.5">
              <span className="text-xs text-[#4F5652] block">Commissioned RT60</span>
              <span className="mt-1 font-mono text-lg font-medium text-[#1E40AF] tabular-nums block">
                {project.rt60After}
              </span>
            </div>
            <div className="bg-[#F7F7F5] border border-[#D6D9D5] rounded-md p-3.5">
              <span className="text-xs text-[#4F5652] block">System Rating</span>
              <span className="mt-1 font-mono text-lg font-medium text-[#111315] tabular-nums block">
                {project.nrcRating}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#D6D9D5]">
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-[#111315]">Acoustic Challenge</h4>
              <p className="text-sm text-[#4F5652] leading-relaxed">{project.challenge}</p>
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-[#111315]">Architectural Intervention</h4>
              <p className="text-sm text-[#4F5652] leading-relaxed">{project.intervention}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#D6D9D5] space-y-2">
            <h4 className="text-sm font-semibold text-[#111315]">Specified Assemblies</h4>
            <p className="text-sm text-[#4F5652] font-mono">
              {project.materials.join('  ·  ')}
            </p>
          </div>

          <div className="pt-4 border-t border-[#D6D9D5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs font-mono text-[#4F5652]">
              Full ISO 3382 impulse response report available on request.
            </span>
            <button
              type="button"
              onClick={() => {
                onRequestSpec(project);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E40AF] rounded-md hover:bg-[#1D3A9E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
            >
              <span>Request Similar Specification</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
