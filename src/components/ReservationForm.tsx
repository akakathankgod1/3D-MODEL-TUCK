import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { FINISH_OPTIONS } from '../data/vehicleData';

interface ReservationFormProps {
  selectedFinishId: string;
  onSelectFinishId: (id: string) => void;
}

const USE_CASES = [
  'Private Expedition & Alpine Trail',
  'Polar / Mountain Survey Fleet',
  'Search, Rescue & Recon Operations',
  'Media & Proving Ground Evaluation',
];

export function ReservationForm({ selectedFinishId, onSelectFinishId }: ReservationFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [useCase, setUseCase] = useState(USE_CASES[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; notes?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  const selectedFinish = FINISH_OPTIONS.find((f) => f.id === selectedFinishId) ?? FINISH_OPTIONS[0];

  useEffect(() => {
    setSubmitted(false);
  }, [selectedFinishId]);

  const validate = () => {
    const next: { fullName?: string; email?: string; notes?: string } = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!notes.trim() || notes.trim().length < 10) {
      next.notes = 'Include your intended terrain or build timeline.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div role="status" className="bg-white border border-[#D5DCE4] rounded-lg p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#3B422E] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="text-xl font-semibold text-[#111315]">Build Inquiry Confirmed</h3>
            <p className="text-sm text-[#4F5652] leading-relaxed">
              Thank you, {fullName}. Your allocation dossier for the{' '}
              <span className="font-medium text-[#111315]">
                Kestrel Recon ({selectedFinish.name})
              </span>{' '}
              configured for <span className="font-medium text-[#111315]">{useCase}</span> has been
              queued. Our build coordinators will email{' '}
              <span className="font-mono text-[#111315]">{email}</span> with chassis schedule windows
              and test-track availability.
            </p>
          </div>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFullName('');
              setEmail('');
              setNotes('');
            }}
            className="px-4 py-2 text-xs font-medium text-[#111315] bg-[#F4F6F9] border border-[#D5DCE4] rounded-md hover:bg-[#E6ECF2] transition-colors cursor-pointer"
          >
            Configure Another Build
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#D5DCE4] rounded-lg p-6 lg:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="res-name" className="block text-xs font-medium text-[#111315]">
            Full Name
          </label>
          <input
            id="res-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
            }}
            aria-invalid={Boolean(errors.fullName)}
            placeholder="Anders Lindholm"
            className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F6F9] border rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#877355]/25 ${
              errors.fullName ? 'border-[#B91C1C]' : 'border-[#D5DCE4] focus:border-[#877355]'
            }`}
          />
          {errors.fullName && (
            <p className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="res-email" className="block text-xs font-medium text-[#111315]">
            Email Address
          </label>
          <input
            id="res-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            placeholder="anders@expedition-team.org"
            className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F6F9] border rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#877355]/25 ${
              errors.email ? 'border-[#B91C1C]' : 'border-[#D5DCE4] focus:border-[#877355]'
            }`}
          />
          {errors.email && (
            <p className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="res-finish" className="block text-xs font-medium text-[#111315]">
            Selected 3D Body Finish
          </label>
          <select
            id="res-finish"
            value={selectedFinishId}
            onChange={(e) => onSelectFinishId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F4F6F9] border border-[#D5DCE4] rounded-md text-[#111315] focus:bg-white focus:border-[#877355] focus:outline-none focus:ring-2 focus:ring-[#877355]/25"
          >
            {FINISH_OPTIONS.map((finish) => (
              <option key={finish.id} value={finish.id}>
                {finish.name} ({finish.hex})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="res-use" className="block text-xs font-medium text-[#111315]">
            Primary Application
          </label>
          <select
            id="res-use"
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F4F6F9] border border-[#D5DCE4] rounded-md text-[#111315] focus:bg-white focus:border-[#877355] focus:outline-none focus:ring-2 focus:ring-[#877355]/25"
          >
            {USE_CASES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="res-notes" className="block text-xs font-medium text-[#111315]">
          Terrain Profile &amp; Delivery Window
        </label>
        <textarea
          id="res-notes"
          rows={3}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (errors.notes) setErrors((p) => ({ ...p, notes: undefined }));
          }}
          aria-invalid={Boolean(errors.notes)}
          placeholder="Specify target region (alpine snow, rocky scrub, dunes), equipment mounting needs, or preferred test-drive date."
          className={`w-full px-3.5 py-2.5 text-sm bg-[#F4F6F9] border rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#877355]/25 ${
            errors.notes ? 'border-[#B91C1C]' : 'border-[#D5DCE4] focus:border-[#877355]'
          }`}
        />
        {errors.notes && (
          <p className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errors.notes}</span>
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs text-[#4F5652]">
          No deposit required for preliminary specification review.
        </span>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-medium text-white bg-[#877355] rounded-md hover:bg-[#705E44] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#877355]"
        >
          Request Build Allocation
        </button>
      </div>
    </form>
  );
}
