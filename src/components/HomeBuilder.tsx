"use client";
import { isSampleId, type Declaration, type ExperienceItem, type PersonalDetail, type SampleId, type SkillItem } from "@/types/resume";

type FormData = {
  name: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
  summary: string;
  experiences: ExperienceItem[];
  education: string;
  skills: SkillItem[];
  certifications: string;
  projects: string;
  profilePicture?: File;
  profilePictureUrl: string;
  personalDetails: PersonalDetail[];
  declaration: Declaration | null;
};

type LocalDraft = {
  selectedTemplate: string | null;
  formData: FormData;
  showPreview: boolean;
  savedAt: string;
  /** The sample this draft started from, if any. */
  sampleId?: SampleId | null;
};
type TabsPreviewProps = {
  formData: FormData;
  sampleId: SampleId | null;
  initialTemplate: string | null;
  onExport: (tpl: string) => void | Promise<void>;
  onExportWord: (tpl: string) => void | Promise<void>;
  onEdit: () => void;
  onTemplateChange?: (tpl: string) => void;
  isExporting?: boolean;
};

function ExportButton({ onClick, isExporting, compact = false, fullWidth = false }: { onClick: () => void; isExporting: boolean; compact?: boolean; fullWidth?: boolean }) {
  return (
    <button
      data-export-button
      className={`bg-blue-600 hover:bg-blue-700 text-white font-semibold ${compact ? "px-4 py-2 text-sm" : fullWidth ? "flex-1 justify-center whitespace-nowrap px-3 py-3" : "px-6 py-2"} rounded-lg transition print:hidden disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg`}
      onClick={onClick}
      disabled={isExporting}
      title="Download PDF (Ctrl+E)"
      type="button"
    >
      {isExporting ? (
        <>
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {fullWidth ? "Making PDF..." : "Generating PDF..."}
        </>
      ) : (
        "Download PDF"
      )}
    </button>
  );
}

/** The Word copy is made in the browser, in one plain layout whichever template is chosen. */
function WordButton({ onClick, className, children }: { onClick: () => void; className: string; children: ReactNode }) {
  return (
    <button
      type="button"
      data-word-button
      onClick={onClick}
      title="Download an editable Word file (plain layout, no photo)"
      className={`rounded-lg border border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 font-semibold transition print:hidden ${className}`}
    >
      {children}
    </button>
  );
}

// Tabbed full-size preview for all templates
function TabsPreview({ formData, sampleId, initialTemplate, onExport, onExportWord, onEdit, onTemplateChange, isExporting = false }: TabsPreviewProps) {
  const [tab, setTab] = useState<string>(getTemplateMeta(initialTemplate).id);
  const tpl = getTemplateMeta(tab);
  const TemplateComponent = tpl.Component;
  const selectTab = (id: string) => {
    setTab(id);
    onTemplateChange?.(id);
  };
  return (
    <div className="z-10 w-full max-w-4xl">
      <div className="flex gap-1 mb-0 -translate-y-px overflow-x-auto">
        {TEMPLATE_LIST.map((t) => (
          <button
            key={t.id}
            className={`px-4 py-2.5 rounded-t-lg font-semibold text-sm whitespace-nowrap transition-all duration-200 ${tab === t.id ? "bg-white/80 dark:bg-neutral-900/80 border-gray-200/80 dark:border-neutral-800 border-t border-x" : "bg-white/40 dark:bg-neutral-950/40 text-gray-600 dark:text-gray-400 border-transparent border-b"}`}
            onClick={() => selectTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-3 sm:p-6 md:p-8 rounded-xl rounded-tl-none border border-gray-200/80 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <p
            className="text-xs text-gray-600 dark:text-gray-400"
            title={`Estimate for one printed A4 page: paper ${carbonFootprint(tpl).paperG} g, printer energy ${carbonFootprint(tpl).energyG} g, ink ${carbonFootprint(tpl).inkG} g (about ${carbonFootprint(tpl).coveragePct}% coverage). Sharing the PDF is about 0 g.`}
          >
            🌱 About {carbonFootprint(tpl).totalG.toFixed(1)} g CO₂e if you print this page
          </p>
          {/* Phones get the bar at the bottom of the screen instead. */}
          <div className="hidden sm:flex gap-3">
            <button
              className="bg-gray-200 dark:bg-neutral-800 hover:bg-gray-300 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 font-semibold px-6 py-2 rounded-lg transition"
              onClick={onEdit}
            >
              Edit Details
            </button>
            <WordButton className="px-6 py-2" onClick={() => onExportWord(tpl.id)}>Download Word</WordButton>
            <ExportButton onClick={() => onExport(tpl.id)} isExporting={isExporting} />
          </div>
        </div>
        <SampleNotice data={formData} sampleId={sampleId} />
        {/* Scaled like a sheet of paper: at phone width the template would reflow into something the PDF isn't. */}
        <div data-preview-page className="rounded border border-gray-200 dark:border-neutral-700 bg-white shadow">
          <ScaledPreview paperWidth={PAPER_WIDTH}>
            <div style={{ minHeight: PAPER_HEIGHT }}>
              <TemplateComponent {...formData} />
            </div>
          </ScaledPreview>
        </div>
      </div>
      {/* Phones: Edit and Download stay on screen however long the resume is. */}
      <div
        data-preview-bar
        className="sm:hidden print:hidden fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <button
          type="button"
          className="shrink-0 bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-200 font-semibold px-3 py-3 rounded-lg"
          onClick={onEdit}
        >
          Edit
        </button>
        <WordButton className="shrink-0 px-3 py-3" onClick={() => onExportWord(tpl.id)}>Word</WordButton>
        <ExportButton fullWidth onClick={() => onExport(tpl.id)} isExporting={isExporting} />
      </div>
    </div>
  );
}
import { Suspense, useEffect, useState, useRef, type ReactNode } from "react";
import Link from "next/link";

import ResumeTemplates from "../components/ResumeTemplates";
import ScaledPreview from "@/components/ScaledPreview";
import { TEMPLATE_COUNT, TEMPLATE_LIST, carbonFootprint, getTemplateMeta } from "@/components/templates/registry";
import { SAMPLE_FRESHER } from "@/components/templates/sampleData";
import { EDITABLE_SAMPLES } from "@/data/editableSamples";
import { isUntouchedSample, sampleLeftovers } from "@/lib/sampleDraft";
import SampleNotice from "@/components/SampleNotice";
import { SamplePeek, SamplePicker } from "@/components/HomeSamples";
import OptionalSections from "@/components/OptionalSections";
import Field from "@/components/Field";
import AfterDownload from "@/components/AfterDownload";
import BuilderStepListener from "@/components/BuilderStepListener";
import { stepFromSearch, urlForStep, type BuilderStep } from "@/lib/builderSteps";
import { resumeFileName } from "@/lib/resumeFileName";
import { AIRewriter } from "../components/AIRewriter";
import { useAuth } from "@/components/AuthProvider";
import { ResumeSaveButton } from "@/components/ResumeSaveButton";
import { ShareResumeLink } from "@/components/ShareResumeLink";
import { ResumeLoader } from "@/components/ResumeLoader";
import { AutosaveIndicator, type SaveStatus } from "@/components/AutosaveIndicator";
import { scheduleAutoSave, cancelAutoSave } from "@/lib/resumesClient";
import { trackFunnelStep, trackPageView } from "@/lib/analytics";
import { Onboarding } from "@/components/Onboarding";
import { ResumeProgress } from "@/components/ResumeProgress";
import ResumeUploader from "@/components/ResumeUploader";
import type { Resume } from "@/types/database";

// The public download counter stays hidden until it reaches this many.
const DOWNLOADS_SHOW_THRESHOLD = 100

// Future-proof features list for the homepage tile (easy to extend)
type Feature = { id: string; title: string; description: string; icon?: string }
const FEATURES: Feature[] = [
  { id: "privacy", title: "Privacy‑first", description: "No ads or ad trackers. Your data stays yours, and PDFs are generated on demand and never stored.", icon: "🔒" },
  { id: "free", title: "Forever Free", description: "All core features at no cost—no trials, no paywalls.", icon: "🆓" },
  {
    id: "templates",
    title: `${TEMPLATE_COUNT} Pro Templates`,
    description: `Including ${TEMPLATE_LIST.slice(0, 4).map((t) => t.label.replace(/ \(.*\)$/, "")).join(", ")} and more. Switch any time with a live preview.`,
    icon: "🎨",
  },
  { id: "ats", title: "Free ATS Checker", description: "Score your resume against any job description. Runs in your browser — nothing is uploaded.", icon: "🎯" },
  { id: "jobs", title: "Daily Fresher Jobs", description: "Entry-level openings and internships, refreshed every day on the Jobs board.", icon: "💼" },
  { id: "ai-rewrite", title: "AI Rewrite Capabilities", description: "Enhance your resume content with AI-powered text rewriting for professional summary, experience, and projects. Needs a free sign-in.", icon: "🤖" },
  { id: "carbon-calculator", title: "Carbon Footprint per Template", description: "Every template shows an eco score and an estimated g CO₂e per printed page, so you can pick a lighter design.", icon: "🌱" },
  { id: "structured-data", title: "Structured Experience + Skills", description: "Work history with dates, and slider-based skill levels.", icon: "🧩" },
  { id: "pdf", title: "PDF Export", description: "One‑click PDF export, optimized for fast and reliable results.", icon: "🖨️" },
];

// A4 at the width the templates are designed for.
const PAPER_WIDTH = 860;
const PAPER_HEIGHT = Math.round(PAPER_WIDTH * Math.SQRT2);

/** Where a blank resume starts: the template made for freshers. */
const STARTER_TEMPLATE = "campus";

const LOCAL_DRAFT_KEY = "rb_local_resume_draft_v1";

function createEmptyFormData(): FormData {
  return {
    name: "",
    email: "",
    phone: "",
    website: "",
    linkedin: "",
    summary: "",
    experiences: [
      { company: "", title: "", startDate: "", endDate: "", current: false, details: "" },
    ],
    education: "",
    skills: [
      { name: "", level: 60 },
    ],
    certifications: "",
    projects: "",
    profilePicture: undefined,
    profilePictureUrl: "",
    personalDetails: [],
    declaration: null,
  };
}

function toSerializableFormData(formData: FormData): FormData {
  return {
    ...formData,
    profilePicture: undefined,
  };
}

const hasExperienceText = (e: ExperienceItem) => [e.company, e.title, e.startDate, e.endDate, e.details].some((v) => (v ?? "").trim());

function hasContent(formData: FormData): boolean {
  return Boolean(
    formData.name.trim() ||
    formData.email.trim() ||
    formData.phone.trim() ||
    formData.website.trim() ||
    formData.linkedin.trim() ||
    formData.summary.trim() ||
    formData.education.trim() ||
    formData.certifications.trim() ||
    formData.projects.trim() ||
    formData.profilePictureUrl ||
    formData.experiences.some(hasExperienceText) ||
    formData.skills.some((skill) => skill.name.trim()) ||
    formData.personalDetails.some((detail) => detail.value.trim()) ||
    formData.declaration
  );
}

/** True when opening a sample would not overwrite anything the visitor wrote. */
function nothingToLose(formData: FormData, sampleId: SampleId | null): boolean {
  return !hasContent(formData) || (sampleId !== null && isUntouchedSample(formData, sampleId));
}

/** Offers a finished file to the visitor. The address is released later because some phones read it late. */
function saveFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
}

/** Builder UI. `landingContent` is server-rendered SEO copy shown only on the landing view. */
export default function HomeBuilder({ landingContent }: { landingContent?: ReactNode }) {
  const { user, loading } = useAuth();
  const [showBuilder, setShowBuilder] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(createEmptyFormData);
  const [showPreview, setShowPreview] = useState(false);
  // Public download count (shown past DOWNLOADS_SHOW_THRESHOLD)
  const [downloads, setDownloads] = useState(0);

  // Export loading state
  const [isExporting, setIsExporting] = useState(false);

  // Resume persistence state
  const [currentResumeId, setCurrentResumeId] = useState<string | undefined>(undefined);
  const [currentResumeName, setCurrentResumeName] = useState<string | undefined>(undefined);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState<Date | undefined>(undefined);
  const hasUnsavedChanges = useRef(false);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [localDraftSavedAt, setLocalDraftSavedAt] = useState<string | null>(null);

  // The sample the form started from, and one asked for by link while a draft is already here.
  const [sampleId, setSampleId] = useState<SampleId | null>(null);
  const [pendingSample, setPendingSample] = useState<SampleId | null>(null);
  // A link asked for a sample or a step, and this browser's draft hasn't been read yet.
  const [opening, setOpening] = useState(false);
  const [ready, setReady] = useState(false);
  // The file just downloaded, while its confirmation is on screen.
  const [downloaded, setDownloaded] = useState<string | null>(null);

  // Resume upload state
  const [showUploader, setShowUploader] = useState(false);

  // Deep link: /?template=campus opens the builder with that template (used by /jobs).
  // Stored in a ref so the local-draft restore below does not override it.
  const deepLinkTemplate = useRef<string | null>(null);
  // /?sample=bcom-accounts opens a filled-in sample instead. It waits for the draft check below, so it
  // can never replace a draft without asking.
  const deepLinkSample = useRef<SampleId | null>(null);
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const sample = params.get("sample");
      if (isSampleId(sample)) {
        deepLinkSample.current = sample;
        setOpening(true);
        return;
      }
      const requested = params.get("template");
      if (requested && TEMPLATE_LIST.some((t) => t.id === requested)) {
        deepLinkTemplate.current = requested;
        setSelectedTemplate(requested);
        setShowBuilder(true);
        trackFunnelStep("template_select");
      } else if (stepFromSearch(window.location.search)) {
        setOpening(true);
      }
    } catch {}
  }, []);

  // Fetch current metrics on mount and track page view
  useEffect(() => {
    const metricsDisabled =
      process.env.ENABLE_METRICS === "false" ||
      process.env.NEXT_PUBLIC_ENABLE_METRICS === "false";
    if (metricsDisabled) return;
    
    const fire = async () => {
      // Track page view (first-party, anonymous count)
      const key = "rb_page_hit_once";
      if (!sessionStorage.getItem(key)) {
        trackPageView();
        sessionStorage.setItem(key, "1");
      }
      
      // Fetch the public download count
      try {
        const res = await fetch("/api/metrics");
        if (res.ok) {
          const data = await res.json();
          setDownloads(Number(data.resume_downloads) || 0);
        }
      } catch {}
    };
    fire();
  }, []);

  const openSample = (id: SampleId) => {
    const sample = EDITABLE_SAMPLES[id];
    setFormData({ ...createEmptyFormData(), ...structuredClone(sample.data) } as FormData);
    setSelectedTemplate(sample.template);
    setSampleId(id);
    setPendingSample(null);
    setShowPreview(false);
    setShowBuilder(true);
    setDownloaded(null);
    trackFunnelStep("sample_open", id);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Restore this browser's draft once the session is known, signed in or not: signing in reloads the
  // page, and the draft written before it must still be there afterwards.
  const draftRestored = useRef(false);
  useEffect(() => {
    if (loading || draftRestored.current) return;
    draftRestored.current = true;
    setReady(true);
    setOpening(false);

    const requestedStep = stepFromSearch(window.location.search);
    const requestedSample = deepLinkSample.current;
    /** Opens what the link asked for. Only for when there is nothing of the visitor's own to lose. */
    const openRequested = () => {
      if (requestedSample) openSample(requestedSample);
      else if (requestedStep) openStep(requestedStep, false);
    };

    try {
      const rawDraft = localStorage.getItem(LOCAL_DRAFT_KEY);
      if (!rawDraft) {
        setHasLocalDraft(false);
        setLocalDraftSavedAt(null);
        openRequested();
        return;
      }

      const draft = JSON.parse(rawDraft) as Partial<LocalDraft>;
      if (!draft.formData) {
        localStorage.removeItem(LOCAL_DRAFT_KEY);
        setHasLocalDraft(false);
        setLocalDraftSavedAt(null);
        openRequested();
        return;
      }

      const restored: FormData = {
        ...createEmptyFormData(),
        ...draft.formData,
        profilePicture: undefined,
        profilePictureUrl: draft.formData.profilePictureUrl || "",
      };
      const restoredSample = isSampleId(draft.sampleId) ? draft.sampleId : null;
      if (requestedSample) {
        if (nothingToLose(restored, restoredSample)) {
          openRequested();
          return;
        }
        // Keep the draft in place underneath, and ask.
        setPendingSample(requestedSample);
      }

      setFormData(restored);
      setSampleId(restoredSample);
      const restoredTemplate = deepLinkTemplate.current
        ?? (typeof draft.selectedTemplate === "string" ? draft.selectedTemplate : null);
      setSelectedTemplate(restoredTemplate);
      setShowPreview(Boolean(draft.showPreview && draft.selectedTemplate && !deepLinkTemplate.current));
      setShowBuilder(Boolean(deepLinkTemplate.current || (restoredTemplate && hasContent(restored)) || requestedSample));
      if (requestedStep && !requestedSample) openStep(requestedStep, hasContent(restored));
      setHasLocalDraft(true);
      setLocalDraftSavedAt(typeof draft.savedAt === "string" ? draft.savedAt : null);
    } catch {
      localStorage.removeItem(LOCAL_DRAFT_KEY);
      setHasLocalDraft(false);
      setLocalDraftSavedAt(null);
      openRequested();
    }
  }, [loading, user]);

  const lastTemplate = useRef<string>(STARTER_TEMPLATE);
  useEffect(() => { if (selectedTemplate) lastTemplate.current = selectedTemplate; }, [selectedTemplate]);

  /** Shows the screen an address asks for. There is nothing to preview until something has been typed. */
  const openStep = (wanted: BuilderStep | null, filled: boolean) => {
    setPendingSample(null);
    setShowBuilder(wanted !== null);
    if (wanted === null) return;
    setShowPreview(wanted === "preview" && filled);
    setSelectedTemplate((t) => (wanted === "templates" ? null : t ?? lastTemplate.current));
  };

  const step: BuilderStep | null = !showBuilder ? null : pendingSample ? "edit" : !selectedTemplate ? "templates" : showPreview ? "preview" : "edit";

  // Screen → address. The first one only corrects the address the visit started on, and drops ?sample= and
  // ?template= from it so that a reload brings back the edited copy. After that, each new screen is a step
  // that Back returns from. Write the address here only: a second write in the same moment would reach
  // followAddress as if the visitor had pressed Back.
  const addressed = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const method = addressed.current ? "pushState" : "replaceState";
    addressed.current = true;
    const url = urlForStep(window.location.href, step);
    if (url !== window.location.href) window.history[method](null, "", url);
  }, [ready, step]);

  // Address → screen, for Back, Forward and links. Nothing to do when the change came from the effect above.
  const followAddress = () => {
    if (!ready) return;
    const wanted = stepFromSearch(window.location.search);
    if (wanted !== step) openStep(wanted, hasContent(formData));
  };

  // A sample picked on the landing view opens in place. The link loads the page instead while this
  // browser's draft hasn't been read yet, or when a resume from the account is open: its autosave would
  // otherwise write the sample over it.
  const pickSample = (id: SampleId): boolean => {
    if (!draftRestored.current || currentResumeId) return false;
    if (nothingToLose(formData, sampleId)) {
      openSample(id);
    } else {
      setPendingSample(id);
      setShowBuilder(true);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    return true;
  };

  // Keep the draft up to date until it is saved to the account. A resume opened from the account has its
  // own autosave, so it never overwrites a draft that is waiting here.
  useEffect(() => {
    if (loading || currentResumeId) return;

    try {
      if (!hasContent(formData)) {
        localStorage.removeItem(LOCAL_DRAFT_KEY);
        setHasLocalDraft(false);
        setLocalDraftSavedAt(null);
        return;
      }

      const savedAt = new Date().toISOString();
      const draft: LocalDraft = {
        selectedTemplate,
        formData: toSerializableFormData(formData),
        showPreview,
        savedAt,
        sampleId,
      };

      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(draft));
      setHasLocalDraft(true);
      setLocalDraftSavedAt(savedAt);
    } catch {
      // Ignore local storage write failures.
    }
  }, [loading, currentResumeId, selectedTemplate, formData, showPreview, sampleId]);

  // Autosave logic - triggers 30 seconds after last change
  useEffect(() => {
    if (!user || !currentResumeId || !hasUnsavedChanges.current) {
      return;
    }

    setSaveStatus('saving');
    scheduleAutoSave(
      currentResumeId,
      formData,
      () => {
        setSaveStatus('saved');
        setLastSaved(new Date());
        hasUnsavedChanges.current = false;
      },
      30000 // 30 seconds
    );

    return () => cancelAutoSave();
  }, [formData, currentResumeId, user]);

  // Mark changes as unsaved when form data changes
  useEffect(() => {
    if (currentResumeId) {
      hasUnsavedChanges.current = true;
    }
  }, [currentResumeId, formData]);

  // Warn user about unsaved changes before leaving
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges.current && currentResumeId) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentResumeId]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S or Cmd+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (user && showPreview) {
          // Trigger save by clicking the save button if it exists
          const saveButton = document.querySelector('[data-save-button]') as HTMLButtonElement;
          if (saveButton) {
            saveButton.click();
          }
        }
      }
      
      // Ctrl+E or Cmd+E to export
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        if (showPreview && selectedTemplate) {
          // Trigger export by clicking the download button if it exists
          const exportButton = document.querySelector('[data-export-button]') as HTMLButtonElement;
          if (exportButton) {
            exportButton.click();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, showPreview, selectedTemplate]);

  const forgetLocalDraft = () => {
    try {
      localStorage.removeItem(LOCAL_DRAFT_KEY);
    } catch {
      // Ignore local storage cleanup failures.
    }
    setHasLocalDraft(false);
    setLocalDraftSavedAt(null);
  };

  // Handle save success
  const handleSaveSuccess = (resumeId: string, name: string) => {
    // A first save moves this browser's draft into the account. Saving a resume that was already in the
    // account leaves any other draft here alone.
    if (!currentResumeId) forgetLocalDraft();
    setCurrentResumeId(resumeId);
    setCurrentResumeName(name);
    setSaveStatus('saved');
    setLastSaved(new Date());
    hasUnsavedChanges.current = false;
  };

  // Handle load resume
  const handleLoadResume = (resume: Resume) => {
    setCurrentResumeId(resume.id);
    setCurrentResumeName(resume.name);
    setShowBuilder(true);
    setSelectedTemplate(resume.template);
    // Resumes saved before a field existed don't have it, so start from the empty form.
    setFormData({ ...createEmptyFormData(), ...(resume.data as Partial<FormData>) });
    setSampleId(null);
    setSaveStatus('saved');
    setLastSaved(new Date(resume.last_edited_at));
    hasUnsavedChanges.current = false;
    setShowPreview(true); // Show preview after loading
  };

  // Handle form field changes
  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, files } = e.target as HTMLInputElement;
    if (type === "file" && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({ ...prev, profilePicture: file }));
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFormData((prev) => ({ ...prev, profilePictureUrl: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Skills handlers
  const addSkill = () => {
    setFormData((prev) => ({ ...prev, skills: [...prev.skills, { name: "", level: 60 }] }));
  };
  const removeSkill = (index: number) => {
    setFormData((prev) => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));
  };
  const updateSkill = (index: number, field: keyof SkillItem, value: string | number) => {
    setFormData((prev) => {
      const next = [...prev.skills];
      next[index] = { ...next[index], [field]: value } as SkillItem;
      return { ...prev, skills: next };
    });
  };

  // Experience list handlers
  const handleExperienceChange = (
    index: number,
    field: keyof ExperienceItem,
    value: string | boolean
  ) => {
    setFormData((prev) => {
      const experiences = [...prev.experiences];
      const updated: ExperienceItem = { ...experiences[index], [field]: value } as ExperienceItem;
      // If current is set, clear endDate
      if (field === "current" && value === true) {
        updated.endDate = "";
      }
      experiences[index] = updated;
      return { ...prev, experiences };
    });
  };

  const addExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { company: "", title: "", startDate: "", endDate: "", current: false, details: "" },
      ],
    }));
  };

  const removeExperience = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== index),
    }));
  };

  // The form is much taller than the preview, so keeping the old scroll position would land below the
  // Download button. Start at the top whenever the preview opens from the form.
  const scrollToPreview = useRef(false);
  useEffect(() => {
    if (!showPreview || !scrollToPreview.current) return;
    scrollToPreview.current = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [showPreview]);

  // Handle form submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToPreview.current = true;
    setShowPreview(true);
    trackFunnelStep("preview_open");
  };

  // Funnel steps: each is counted at most once per tab visit (see trackFunnelStep).
  useEffect(() => {
    if (showBuilder) trackFunnelStep("builder_open");
  }, [showBuilder]);

  /** For a template the visitor picked. One the builder starts with isn't counted as chosen. */
  const chooseTemplate = (id: string) => {
    setSelectedTemplate(id);
    trackFunnelStep("template_select");
  };

  const startBuilder = () => {
    setSelectedTemplate((t) => t ?? STARTER_TEMPLATE);
    setShowBuilder(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const goToLanding = () => {
    setPendingSample(null);
    setShowBuilder(false);
  };

  const clearLocalDraft = () => {
    if ((currentResumeId || !nothingToLose(formData, sampleId)) && !confirm("Delete the resume saved in this browser? This can't be undone.")) return;
    forgetLocalDraft();
    // Let go of a resume opened from the account first, or its autosave would write the empty form over it.
    cancelAutoSave();
    hasUnsavedChanges.current = false;
    setCurrentResumeId(undefined);
    setCurrentResumeName(undefined);
    setSaveStatus("idle");
    setDownloaded(null);
    setSampleId(null);
    setSelectedTemplate(null);
    setFormData(createEmptyFormData());
    setShowPreview(false);
    setShowBuilder(false);
  };

  const fillWithExample = () => {
    if (hasContent(formData) && !confirm("Replace your current details with example content?")) return;
    setSampleId(null);
    setFormData({ ...createEmptyFormData(), ...SAMPLE_FRESHER, certifications: SAMPLE_FRESHER.certifications || "", projects: SAMPLE_FRESHER.projects || "", profilePictureUrl: "", personalDetails: [], declaration: null });
  };

  /** Counts a sample only when it was edited: the untouched original says nothing about its use. */
  const countSampleDownload = () => {
    if (sampleId && !isUntouchedSample(formData, sampleId)) trackFunnelStep("sample_download", sampleId);
  };

  const exportWord = async (tpl: string) => {
    const fileName = resumeFileName(formData.name, "docx");
    setDownloaded(null);
    try {
      const [{ buildResumeDocx, DOCX_MIME }, { toResumeData }] = await Promise.all([import("@/lib/word/resumeDocx"), import("@/lib/resumeData")]);
      saveFile(new Blob([buildResumeDocx(toResumeData(formData), tpl === "campus")], { type: DOCX_MIME }), fileName);
      setDownloaded(fileName);
      trackFunnelStep("word_download");
      countSampleDownload();
    } catch {
      alert("Could not make the Word file. Please check your connection and try again.");
    }
  };

  const exportPdf = async (tpl: string) => {
    const fileName = resumeFileName(formData.name, "pdf");
    setDownloaded(null);
    setIsExporting(true);
    try {
      // Same-origin request: the Auth.js session cookie (if any) raises the rate limit.
      const res = await fetch("/api/export-pdf", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, profilePicture: undefined, selectedTemplate: tpl }),
      });
      if (res.ok) {
        saveFile(await res.blob(), fileName);
        setDownloaded(fileName);
        // The public download count is kept server-side by /api/export-pdf; this is only the funnel step.
        trackFunnelStep("pdf_download");
        countSampleDownload();
      } else {
        const error = await res.json().catch(() => ({ error: "Failed to export PDF" }));
        alert(error.error || "Failed to export PDF.");
      }
    } finally {
      setIsExporting(false);
    }
  };

  const activeTemplate = getTemplateMeta(selectedTemplate);
  const LivePreviewComponent = activeTemplate.Component;

  return (
    <div className={`relative min-h-screen w-full bg-white dark:bg-black flex flex-col items-center pt-6 px-4 ${showBuilder && selectedTemplate && showPreview ? "pb-24 sm:pb-6" : "pb-6"}`}>
      <div className="absolute pointer-events-none inset-0 flex items-center justify-center dark:bg-black bg-white [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"></div>
      <Onboarding />
      <Suspense fallback={null}><BuilderStepListener onChange={followAddress} /></Suspense>
      <main className="w-full max-w-6xl flex flex-col items-center gap-6">
        {/* Landing page */}
        {opening && <p role="status" className="z-10 my-24 text-gray-700 dark:text-gray-300">Opening the builder…</p>}
        {!showBuilder && !opening && (
          <>
            <div className="z-10 grid grid-cols-1 lg:grid-cols-5 gap-8 items-start mt-2 md:mt-4 w-full max-w-6xl">
              <div className="lg:col-span-3 flex flex-col gap-5">
                <div>
                  <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white !leading-tight">
                    Open a resume sample, make it yours, <span className="text-blue-600 dark:text-blue-400">download it free</span>
                  </h1>
                  <p className="mt-3 text-base text-gray-700 dark:text-gray-300 max-w-2xl">
                    It opens filled in, so you only change the details. Word or PDF, no sign-up, no payment.
                  </p>
                </div>
                {hasLocalDraft && (
                  <div data-home-draft className="flex flex-col gap-3 rounded-lg border border-amber-300/80 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-900/20 p-4">
                    <p className="text-sm text-amber-900 dark:text-amber-200">
                      You have a resume saved in this browser{localDraftSavedAt ? `, last updated ${new Date(localDraftSavedAt).toLocaleString()}` : ""}.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={startBuilder} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg">
                        Continue editing
                      </button>
                      <button
                        type="button"
                        onClick={clearLocalDraft}
                        className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-100 dark:border-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-800 text-sm"
                      >
                        Start Fresh
                      </button>
                    </div>
                  </div>
                )}
                <SamplePicker onPick={pickSample} />
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  {!hasLocalDraft && (
                    <button
                      type="button"
                      onClick={startBuilder}
                      className="shrink-0 rounded-lg border border-blue-600 dark:border-blue-400 px-5 py-2.5 font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                    >
                      Start with a blank resume
                    </button>
                  )}
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Different field? Read the guide for{" "}
                    <Link href="/resume-format/engineering-fresher/" className="text-blue-700 dark:text-blue-300 underline">B.Tech</Link>,{" "}
                    <Link href="/resume-format/internship/" className="text-blue-700 dark:text-blue-300 underline">internships</Link> or{" "}
                    <Link href="/resume-format/biodata/" className="text-blue-700 dark:text-blue-300 underline">biodata</Link>.
                  </p>
                </div>
              </div>
              <div className="lg:col-span-2">
                <SamplePeek />
              </div>
            </div>

            <section aria-labelledby="what-you-get" className="z-10 w-full max-w-6xl p-6 rounded-xl border border-gray-200/80 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 backdrop-blur-sm">
              <h2 id="what-you-get" className="text-xl font-bold text-gray-900 dark:text-white">What you get</h2>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {FEATURES.slice(0, 6).map((f) => (
                  <div key={f.id} className="flex items-start gap-4">
                    <div className="text-2xl mt-1">{f.icon ?? "✔️"}</div>
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-gray-200">{f.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{f.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Template selection */}
        {showBuilder && (
          <div className="relative z-10 w-full max-w-6xl flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goToLanding}
              className="text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-300 hover:underline"
            >
              ← Back to landing page
            </button>
            {/* A tiny download count reads as "nobody uses this", so it appears once it passes the threshold. */}
            {downloads >= DOWNLOADS_SHOW_THRESHOLD && (
              <span className="text-sm text-gray-600 dark:text-gray-300">⬇️ {downloads} downloads</span>
            )}
          </div>
        )}

        {/* A sample was asked for by link, but there is a resume here already. Nothing changes until they choose. */}
        {pendingSample && (
          <section aria-labelledby="keep-or-replace" data-sample-choice className="z-10 w-full max-w-xl mt-6 p-6 rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col gap-4">
            <h1 id="keep-or-replace" className="text-xl font-bold text-gray-900 dark:text-white">You already have a resume in this browser</h1>
            <p className="text-gray-700 dark:text-gray-300">
              {formData.name.trim() ? <>It&apos;s in the name of <strong>{formData.name.trim()}</strong>. </> : null}
              Opening the “{EDITABLE_SAMPLES[pendingSample].label}” sample would replace it, and that can&apos;t be undone.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={() => setPendingSample(null)} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-lg">
                Keep my resume
              </button>
              <button type="button" onClick={() => openSample(pendingSample)} className="border border-gray-300 dark:border-neutral-700 text-gray-800 dark:text-gray-200 font-semibold px-5 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800">
                Replace it with the sample
              </button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Want both? Keep yours and download it first, then open the sample again.
            </p>
          </section>
        )}

        {showBuilder && !pendingSample && !selectedTemplate && (
          <ResumeTemplates onSelect={chooseTemplate} />
        )}

        {/* After template selection: show builder */}
        
      {showBuilder && !pendingSample && selectedTemplate && !showPreview && (
  <div className="z-10 w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
    {/* Left: editor */}
    <div className="w-full p-6 md:p-8 rounded-xl border border-gray-200/80 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 backdrop-blur-sm">
      {/* Template switcher + quick start */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label htmlFor="template-switcher" className="text-sm font-medium text-gray-700 dark:text-gray-300">Template</label>
        <select
          id="template-switcher"
          value={activeTemplate.id}
          onChange={(e) => chooseTemplate(e.target.value)}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-800 dark:text-gray-200"
        >
          {TEMPLATE_LIST.map((t) => (
            <option key={t.id} value={t.id}>{t.label}{t.isNew ? " (new)" : ""}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setSelectedTemplate(null)}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-300/80 dark:border-neutral-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800"
        >
          Browse gallery
        </button>
        <button
          type="button"
          onClick={fillWithExample}
          className="text-sm px-3 py-1.5 rounded-lg border border-teal-300/80 dark:border-teal-800 text-teal-800 dark:text-teal-200 bg-teal-50/70 dark:bg-teal-900/20 hover:bg-teal-100 dark:hover:bg-teal-900/40"
          title="Fill the form with a sample fresher resume you can edit"
        >
          ✨ Start from a fresher example
        </button>
      </div>

      <p className="mb-4 text-xs text-amber-700 dark:text-amber-300">
        Tip: templates are designed for single-page resumes — keep details concise. Freshers: lead with education and projects.
      </p>

      <div>
          <SampleNotice data={formData} sampleId={sampleId} />
          {/* A sample fills every section, so the bar would call someone else's resume finished. */}
          {!(sampleId && sampleLeftovers(formData, sampleId).length > 0) && <ResumeProgress formData={formData} />}
          <form onSubmit={handleFormSubmit} onInput={() => trackFunnelStep("first_field")} className="flex flex-col gap-4">
            <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Enter Your Details</h2>
              {user && (
                <div className="flex items-center gap-2 flex-wrap">
                  <AutosaveIndicator 
                    status={saveStatus} 
                    lastSaved={lastSaved} 
                    resumeName={currentResumeName}
                  />
                  <ResumeLoader 
                    onLoadResume={handleLoadResume}
                    currentResumeId={currentResumeId}
                  />
                  <ResumeSaveButton
                    currentResumeId={currentResumeId}
                    currentResumeName={currentResumeName}
                    template={selectedTemplate || 'minimalist'}
                    data={formData}
                    onSaveSuccess={handleSaveSuccess}
                  />
                  {currentResumeId && <ShareResumeLink resumeId={currentResumeId} />}
                </div>
              )}
              {(!user || (hasLocalDraft && !currentResumeId)) && (
                <div className="flex items-center gap-2 flex-wrap justify-end text-xs">
                  <span className="rounded-full border border-amber-200/80 bg-amber-50/80 px-3 py-1.5 text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/30 dark:text-amber-200">
                    Saved only in this browser{localDraftSavedAt ? ` • updated ${new Date(localDraftSavedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}. {user ? "Press Save Resume to keep it in your account." : "Sign in to sync across devices."}
                  </span>
                  {hasLocalDraft && (
                    <button
                      type="button"
                      onClick={clearLocalDraft}
                      className="rounded-lg border border-gray-300/80 px-3 py-1.5 text-gray-700 transition hover:bg-gray-100 dark:border-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-800"
                    >
                      Clear local draft
                    </button>
                  )}
                </div>
              )}
            </div>
            
            {/* Resume Upload Section */}
            {user && (
              <div className="mb-4">
                <button
                  type="button"
                  onClick={() => setShowUploader(!showUploader)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:from-purple-100 hover:to-blue-100 dark:hover:from-purple-900/30 dark:hover:to-blue-900/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 dark:text-white">Import from Existing Resume</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Upload a PDF or DOCX file to auto-fill your details</p>
                    </div>
                  </div>
                  <svg className={`w-5 h-5 text-gray-500 transition-transform ${showUploader ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {showUploader && (
                  <div className="mt-4 p-6 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-lg">
                    <ResumeUploader 
                      onResumeImported={(parsedResume) => {
                        setSampleId(null);
                        setFormData({
                          name: parsedResume.name || formData.name,
                          email: parsedResume.email || formData.email,
                          phone: parsedResume.phone || formData.phone,
                          website: parsedResume.website || formData.website,
                          linkedin: parsedResume.linkedin || formData.linkedin,
                          summary: parsedResume.summary || formData.summary,
                          experiences: parsedResume.experiences?.length ? parsedResume.experiences : formData.experiences,
                          education: parsedResume.education || formData.education,
                          skills: parsedResume.skills?.length ? parsedResume.skills : formData.skills,
                          certifications: parsedResume.certifications || formData.certifications,
                          projects: parsedResume.projects || formData.projects,
                          profilePicture: formData.profilePicture,
                          profilePictureUrl: formData.profilePictureUrl,
                          personalDetails: formData.personalDetails,
                          declaration: formData.declaration,
                        });
                        hasUnsavedChanges.current = true;
                        setShowUploader(false);
                      }}
                    />
                  </div>
                )}
              </div>
            )}
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full name">
                <input type="text" name="name" placeholder="e.g. Priya Sharma" autoComplete="name" className="bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none" required value={formData.name} onChange={handleFieldChange} />
              </Field>
              <Field label="Email">
                <input type="email" name="email" placeholder="e.g. priya@example.com" autoComplete="email" className="bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none" required value={formData.email} onChange={handleFieldChange} />
              </Field>
              <Field label="Phone number">
                <input type="tel" name="phone" placeholder="e.g. 98765 43210" autoComplete="tel" className="bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none" value={formData.phone} onChange={handleFieldChange} />
              </Field>
              <Field label="Website or GitHub" optional>
                <input type="text" inputMode="url" autoComplete="url" name="website" placeholder="e.g. github.com/you" className="bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none" value={formData.website} onChange={handleFieldChange} />
              </Field>
              <Field label="LinkedIn" optional className="sm:col-span-2">
                <input type="text" inputMode="url" name="linkedin" placeholder="e.g. linkedin.com/in/you" className="bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none" value={formData.linkedin} onChange={handleFieldChange} />
              </Field>
            </div>
            
            {/* Professional Summary */}
            <div className="mt-4">
              <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 mb-2">Summary</h3>
              <div className="space-y-2">
                <textarea name="summary" aria-label="Summary" placeholder="Two or three lines: what you studied, what you are good at, and the job you want" className="w-full bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 min-h-[80px] focus:ring-2 focus:ring-blue-400 outline-none" value={formData.summary} onChange={handleFieldChange} />
                <AIRewriter
                  text={formData.summary}
                  type="summary"
                  onRewrite={(rewritten) => setFormData(prev => ({ ...prev, summary: rewritten }))}
                  disabled={!user}
                />
              </div>
            </div>

            {/* Education */}
            <div className="mt-4">
              <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 mb-2">Education</h3>
              <textarea name="education" aria-label="Education" placeholder={"One per line, latest first, e.g.\nB.Com, Delhi University, 2024–2027, 7.8 CGPA\nClass 12 (CBSE), 2024, 82%"} className="w-full bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 min-h-[92px] focus:ring-2 focus:ring-blue-400 outline-none" value={formData.education} onChange={handleFieldChange} />
            </div>

            {/* Work Experience */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">Work experience and internships</h3>
                <button type="button" onClick={addExperience} className="shrink-0 whitespace-nowrap text-sm px-3 py-1.5 rounded-md bg-blue-100/80 text-blue-700 hover:bg-blue-200/80 border border-blue-200/80 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/80 dark:border-blue-800/80">Add job</button>
              </div>
              {formData.experiences.length === 0 ? (
                <p data-no-experience className="rounded-lg border border-gray-200 dark:border-neutral-800 px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                  That&apos;s fine, this section is left off your resume. Use Projects below to show what you can do. If you remember an internship, part-time job or volunteering, press Add job.
                </p>
              ) : formData.experiences.every((e) => !hasExperienceText(e)) && (
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, experiences: [] }))}
                  className="mb-3 rounded-lg border border-gray-300 dark:border-neutral-700 px-4 py-2 text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  I have no experience yet
                </button>
              )}
              <div className="flex flex-col gap-4">
                {formData.experiences.map((exp, idx) => (
                  <div key={idx} className="p-4 border border-gray-200/80 dark:border-neutral-800/80 rounded-lg bg-white/30 dark:bg-black/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Job title">
                        <input type="text" placeholder="e.g. Accounts Intern" className="bg-white/50 dark:bg-black/20 border-gray-300/50 dark:border-neutral-700/50 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none" value={exp.title} onChange={(e) => handleExperienceChange(idx, "title", (e.target as HTMLInputElement).value)} />
                      </Field>
                      <Field label="Company">
                        <input type="text" placeholder="e.g. a company, shop or college club" className="bg-white/50 dark:bg-black/20 border-gray-300/50 dark:border-neutral-700/50 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none" value={exp.company} onChange={(e) => handleExperienceChange(idx, "company", (e.target as HTMLInputElement).value)} />
                      </Field>
                      <Field label="Start date">
                        <input type="text" placeholder="e.g. May 2026" className="bg-white/50 dark:bg-black/20 border-gray-300/50 dark:border-neutral-700/50 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none" value={exp.startDate} onChange={(e) => handleExperienceChange(idx, "startDate", (e.target as HTMLInputElement).value)} />
                      </Field>
                      <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <Field label="End date" className="sm:col-span-2">
                          <input type="text" placeholder="e.g. Jul 2026" className="bg-white/50 dark:bg-black/20 border-gray-300/50 dark:border-neutral-700/50 rounded-md px-3 py-2 text-sm disabled:opacity-50 focus:ring-2 focus:ring-blue-400 outline-none" value={exp.endDate || ""} onChange={(e) => handleExperienceChange(idx, "endDate", (e.target as HTMLInputElement).value)} disabled={!!exp.current} />
                        </Field>
                        <label className="flex items-center gap-2 pb-2 text-xs select-none text-gray-700 dark:text-gray-300">
                          <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" checked={!!exp.current} onChange={(e) => handleExperienceChange(idx, "current", (e.target as HTMLInputElement).checked)} />
                          <span>Current role</span>
                        </label>
                      </div>
                      <div className="sm:col-span-2 space-y-2">
                        <Field label="What you did">
                          <textarea placeholder={"One point per line, with a number if you have one, e.g. Entered 200 bills a week in Tally"} className="w-full bg-white/50 dark:bg-black/20 border-gray-300/50 dark:border-neutral-700/50 rounded-md px-3 py-2 text-sm min-h-[60px] focus:ring-2 focus:ring-blue-400 outline-none" value={exp.details} onChange={(e) => handleExperienceChange(idx, "details", (e.target as HTMLTextAreaElement).value)} />
                        </Field>
                        <AIRewriter
                          text={exp.details}
                          type="experience"
                          onRewrite={(rewritten) => handleExperienceChange(idx, "details", rewritten)}
                          disabled={!user}
                        />
                      </div>
                    </div>
                    <div className="mt-2 flex justify-end">
                      <button type="button" onClick={() => removeExperience(idx)} className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-500 font-medium">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div className="mt-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">Skills</h3>
                <button type="button" onClick={addSkill} className="shrink-0 whitespace-nowrap text-sm px-3 py-1.5 rounded-md bg-blue-100/80 text-blue-700 hover:bg-blue-200/80 border border-blue-200/80 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/80 dark:border-blue-800/80">Add skill</button>
              </div>
              <div className="flex flex-col gap-3">
                {formData.skills.map((skill, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <Field label="Skill">
                      <input type="text" placeholder="e.g. Tally, Excel, Java" className="bg-white/50 dark:bg-black/20 border-gray-300/50 dark:border-neutral-700/50 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none" value={skill.name} onChange={(e) => updateSkill(idx, "name", (e.target as HTMLInputElement).value)} />
                    </Field>
                    <div className="sm:col-span-2 flex items-center gap-3 pb-1.5">
                      <input type="range" aria-label={`How good you are at ${skill.name || "this skill"}`} min={0} max={100} step={5} className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-neutral-700" value={skill.level} onChange={(e) => updateSkill(idx, "level", Number((e.target as HTMLInputElement).value))} />
                      <span className="text-xs w-10 text-right text-gray-600 dark:text-gray-400">{skill.level}%</span>
                      <button type="button" onClick={() => removeSkill(idx)} className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-500 font-medium">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="mt-4">
              <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 mb-2">Certifications (optional)</h3>
              <textarea name="certifications" aria-label="Certifications" placeholder="One per line, e.g. Tally Prime, 2026" className="w-full bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 min-h-[40px] focus:ring-2 focus:ring-blue-400 outline-none" value={formData.certifications} onChange={handleFieldChange} />
            </div>

            {/* Projects */}
            <div className="mt-4">
              <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 mb-2">Projects (optional)</h3>
              <div className="space-y-2">
                <textarea name="projects" aria-label="Projects" placeholder="One per line, e.g. GST filing for a mock firm, final-year project, 2026" className="w-full bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-4 py-2 min-h-[40px] focus:ring-2 focus:ring-blue-400 outline-none" value={formData.projects} onChange={handleFieldChange} />
                <AIRewriter
                  text={formData.projects}
                  type="projects"
                  onRewrite={(rewritten) => setFormData(prev => ({ ...prev, projects: rewritten }))}
                  disabled={!user}
                />
              </div>
            </div>

            <OptionalSections
              details={formData.personalDetails}
              declaration={formData.declaration}
              onDetails={(personalDetails) => setFormData((prev) => ({ ...prev, personalDetails }))}
              onDeclaration={(declaration) => setFormData((prev) => ({ ...prev, declaration }))}
            />
            <div>
              <label htmlFor="profile-picture" className="block mb-1 font-medium text-sm text-gray-800 dark:text-gray-200">Photo (optional, only some templates show it)</label>
              <input id="profile-picture" type="file" name="profilePicture" accept="image/*" className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100/80 file:text-blue-700 hover:file:bg-blue-200/80 dark:file:bg-blue-900/50 dark:file:text-blue-300 dark:hover:file:bg-blue-900/80" onChange={handleFieldChange} />
            </div>
            <button type="submit" className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-transform transform hover:scale-105 shadow-lg">Preview All Templates &amp; Download</button>
          </form>
      </div>
    </div>

    {/* Right: live preview (desktop) */}
    <aside className="hidden lg:block lg:sticky lg:top-20" aria-label="Live preview">
      <div className="rounded-xl border border-gray-200/80 dark:border-neutral-800 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Live preview · {activeTemplate.label}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Updates as you type</p>
          </div>
          <div className="flex gap-2">
            <WordButton className="px-3 py-2 text-sm" onClick={() => exportWord(activeTemplate.id)}>Word</WordButton>
            <ExportButton compact onClick={() => exportPdf(activeTemplate.id)} isExporting={isExporting} />
          </div>
        </div>
        <div className="rounded-lg bg-gray-100 dark:bg-neutral-800 p-3 max-h-[calc(100vh-11rem)] overflow-y-auto">
          <div className="shadow-md">
            <ScaledPreview>
              <LivePreviewComponent {...formData} />
            </ScaledPreview>
          </div>
        </div>
      </div>
    </aside>
  </div>
)}

{/* Show resume preview after form submit */}
{showBuilder && !pendingSample && selectedTemplate && showPreview && (
  <div className="w-full mt-8 flex flex-col items-center">
    <TabsPreview
      formData={formData}
      sampleId={sampleId}
      initialTemplate={selectedTemplate}
      onTemplateChange={chooseTemplate}
      onExport={exportPdf}
      onExportWord={exportWord}
      onEdit={() => setShowPreview(false)}
      isExporting={isExporting}
    />
  </div>
)}

        {!showBuilder && !opening && landingContent}

        {showBuilder && downloaded && <AfterDownload fileName={downloaded} onClose={() => setDownloaded(null)} />}
      </main>


      <footer className="mt-16 w-full max-w-6xl flex flex-col items-center gap-3 text-gray-500 dark:text-gray-400 text-xs py-8">
        <div className="flex items-center flex-wrap gap-3 justify-center">
          <span className="text-sm">Made with ❤️ by Seva</span>
          <span className="hidden sm:inline">•</span>
          <Link href="/free-resume-builder/" className="text-sm hover:underline">100% free, no paywall</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/about/" className="text-sm hover:underline">About and contact</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/privacy" className="text-sm hover:underline">Privacy & Transparency</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/blog/" className="text-sm hover:underline">Blog</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/jobs/" className="text-sm hover:underline">Fresher Jobs</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/resume-templates/" className="text-sm hover:underline">Resume Templates</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/resume-format/" className="text-sm hover:underline">Resume Formats</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/ats-checker/" className="text-sm hover:underline">ATS Checker</Link>
          <span className="hidden sm:inline">•</span>
          <Link href="/roast-my-resume/" className="text-sm hover:underline">Roast My Resume</Link>
          <span className="hidden sm:inline">•</span>
          <a href="https://github.com/SevaVerse/creative.resumes" target="_blank" rel="noopener noreferrer" className="text-sm hover:underline">Open source on GitHub</a>
        </div>
      </footer>
    </div>
  );
}