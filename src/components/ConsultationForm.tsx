import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ConsultationFormProps {
  prefilledScope?: string;
}

interface FormState {
  fullName: string;
  email: string;
  organization: string;
  projectType: string;
  brief: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  brief?: string;
}

const PROJECT_TYPES = [
  'Cultural & Performance Hall',
  'Corporate Atrium & Workplace',
  'Museum & Exhibition Gallery',
  'Hospitality & Civic Space',
];

export function ConsultationForm({ prefilledScope }: ConsultationFormProps) {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    organization: '',
    projectType: PROJECT_TYPES[0],
    brief: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledScope) {
      setForm((prev) => ({
        ...prev,
        brief: prefilledScope,
      }));
      setSubmitted(false);
    }
  }, [prefilledScope]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid work or studio email address.';
    }
    if (!form.brief.trim() || form.brief.trim().length < 15) {
      nextErrors.brief = 'Share at least a short note on room dimensions or acoustic goals.';
    }
    return nextErrors;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="bg-white border border-[#D6D9D5] rounded-lg p-8 space-y-4"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#1E40AF] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-[#111315]">
              Consultation Request Received
            </h3>
            <p className="text-sm text-[#4F5652] leading-relaxed">
              Thank you, {form.fullName}. A senior acoustic engineer in our Copenhagen or
              Portland studio will review your project brief for{' '}
              <span className="font-medium text-[#111315]">{form.projectType}</span> and send
              preliminary scheduling times to{' '}
              <span className="font-mono text-[#111315]">{form.email}</span> within one business day.
            </p>
          </div>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setForm({
                fullName: '',
                email: '',
                organization: '',
                projectType: PROJECT_TYPES[0],
                brief: '',
              });
            }}
            className="px-4 py-2 text-xs font-medium text-[#111315] bg-[#F7F7F5] border border-[#D6D9D5] rounded-md hover:bg-[#ECEEEB] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            Submit Another Brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#D6D9D5] rounded-lg p-6 lg:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="full-name" className="block text-xs font-medium text-[#111315]">
            Full Name
          </label>
          <input
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, fullName: e.target.value }));
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            aria-invalid={Boolean(errors.fullName)}
            placeholder="Astrid Lindqvist"
            className={`w-full px-3.5 py-2.5 text-sm bg-[#F7F7F5] border rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 ${
              errors.fullName ? 'border-[#B91C1C]' : 'border-[#D6D9D5] focus:border-[#1E40AF]'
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
          <label htmlFor="work-email" className="block text-xs font-medium text-[#111315]">
            Work Email
          </label>
          <input
            id="work-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, email: e.target.value }));
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            placeholder="astrid@architecture-practice.dk"
            className={`w-full px-3.5 py-2.5 text-sm bg-[#F7F7F5] border rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 ${
              errors.email ? 'border-[#B91C1C]' : 'border-[#D6D9D5] focus:border-[#1E40AF]'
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
          <label htmlFor="organization" className="block text-xs font-medium text-[#111315]">
            Firm or Organization <span className="text-[#4F5652]">(Optional)</span>
          </label>
          <input
            id="organization"
            name="organization"
            type="text"
            autoComplete="organization"
            value={form.organization}
            onChange={(e) => setForm((prev) => ({ ...prev, organization: e.target.value }))}
            placeholder="Nordic Civic Partners"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F5] border border-[#D6D9D5] rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="project-type" className="block text-xs font-medium text-[#111315]">
            Space Typology
          </label>
          <select
            id="project-type"
            name="projectType"
            value={form.projectType}
            onChange={(e) => setForm((prev) => ({ ...prev, projectType: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F7F7F5] border border-[#D6D9D5] rounded-md text-[#111315] focus:bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25"
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="project-brief" className="block text-xs font-medium text-[#111315]">
          Room Dimensions, Surface Finishes &amp; Timeline
        </label>
        <textarea
          id="project-brief"
          name="brief"
          rows={4}
          value={form.brief}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, brief: e.target.value }));
            if (errors.brief) setErrors((prev) => ({ ...prev, brief: undefined }));
          }}
          aria-invalid={Boolean(errors.brief)}
          placeholder="Approximate floor area, ceiling height, current finishes (concrete/glass/timber), and target completion window."
          className={`w-full px-3.5 py-2.5 text-sm bg-[#F7F7F5] border rounded-md text-[#111315] placeholder:text-[#4F5652]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 ${
            errors.brief ? 'border-[#B91C1C]' : 'border-[#D6D9D5] focus:border-[#1E40AF]'
          }`}
        />
        {errors.brief && (
          <p className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errors.brief}</span>
          </p>
        )}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs text-[#4F5652]">
          CAD/Revit acoustic packages reviewed under NDA on request.
        </span>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-medium text-white bg-[#1E40AF] rounded-md hover:bg-[#1D3A9E] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
        >
          Send Consultation Brief
        </button>
      </div>
    </form>
  );
}
