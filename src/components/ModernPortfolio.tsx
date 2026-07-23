import { FormEvent, ReactNode, useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import {
  aboutMeData,
  activitiesData,
  educationData,
  experienceData,
  skillsData,
} from '../data';
import { Project } from '../types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface ModernPortfolioProps {
  isMuted: boolean;
  onKeyPress: () => void;
  playSuccessSound: () => void;
  switchToRetro: () => void;
  projects: Project[];
  addCustomProject: (project: Project) => void;
}

// ---------------------------------------------------------------------------
// Project case-study notes
// teaserFocus : ≤15 words shown on bento tile
// modalFocus  : full first-person engineering rationale shown in modal
// ---------------------------------------------------------------------------
const projectNotes: Record<
  string,
  { question: string; approach: string; teaserFocus: string; modalFocus: string }
> = {
  'proj-1': {
    question: 'Can noisy biological sound become useful model input?',
    approach:
      'Audio cleanup, Mel spectrogram conversion, and separate cardiac/pulmonary classifiers.',
    teaserFocus:
      'Built a Librosa DSP pipeline to clean audio before model training — 92.15% accuracy.',
    modalFocus:
      'I built a dedicated digital signal processing pipeline using Librosa to filter noise and convert raw audio into high-fidelity Mel Spectrograms, ensuring clean input features before training the neural network classifiers. Preprocessing came first; architecture choices came after the signal was trustworthy.',
  },
  'proj-2': {
    question: 'Can a classifier explain why a claim looks unreliable?',
    approach:
      'Hybrid BERT-CNN classification with Gemini verification and local explanation overlays.',
    teaserFocus:
      'Added LIME/SHAP overlays so every prediction ships with an auditable decision path.',
    modalFocus:
      'I integrated local explanation overlays using LIME and SHAP alongside real-time Gemini verification, ensuring users can inspect and audit the classifier\'s decision path rather than relying on a black-box accuracy number. Stopping at 96.2% accuracy would have hidden the model\'s failure modes.',
  },
  'proj-3': {
    question: 'Can LLM workflows create usable business intelligence at scale?',
    approach:
      'FastAPI orchestration across scraping, classification, and generated outbound strategy.',
    teaserFocus:
      'Orchestrated Playwright scrapers and Llama 3 agents through a high-concurrency FastAPI layer.',
    modalFocus:
      'I designed a high-concurrency FastAPI orchestration layer to coordinate Playwright web scraping and asynchronous LLM pipelines, shifting execution from isolated scripts into a cohesive backend product. The bottleneck was concurrency management, not model quality — so I solved that first.',
  },
};

// ---------------------------------------------------------------------------
// Working principles — no recruiter-facing framing, only engineering voice
// ---------------------------------------------------------------------------
const workingPrinciples = [
  'Start with the signal: image, audio, or text quality before model selection.',
  'Make the backend boring enough that the AI part can be trusted.',
  'I build interactive frontends as verification environments — so pipeline outputs can be pressure-tested in real time, not just evaluated offline.',
];

// ---------------------------------------------------------------------------
// Skill groups for the ribbon tile
// ---------------------------------------------------------------------------
const cvSkills = [
  'OpenCV',
  'Image Processing',
  'Object Detection',
  'Feature Extraction',
  'PyTorch & CNNs',
  'TensorFlow & Keras',
];
const backendSkills = ['FastAPI', 'Python', 'SQL', 'React', 'JavaScript'];
const toolSkills = skillsData
  .filter((s) => !cvSkills.includes(s.name) && !backendSkills.includes(s.name))
  .map((s) => s.name);

// ---------------------------------------------------------------------------
// Modal types
// ---------------------------------------------------------------------------
type ModalContent =
  | { type: 'project'; projectId: string }
  | { type: 'cv' }
  | { type: 'contact' }
  | null;

// ---------------------------------------------------------------------------
// Shared sub-components
// ---------------------------------------------------------------------------
function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Close panel"
      onClick={onClick}
      className="absolute top-4 right-4 p-1.5 rounded-sm border border-white/10 text-[#c2d1b2]/50 hover:text-white hover:border-white/30 transition-all"
    >
      <X className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}

function SkillTag({
  label,
  accent = false,
}: {
  label: string;
  accent?: boolean;
}) {
  return (
    <span
      className={`rounded-sm px-2.5 py-1 text-xs font-medium transition hover:text-white ${
        accent
          ? 'border border-[#f4b342]/25 text-[#c2d1b2]/80 hover:border-[#f4b342]/50'
          : 'border border-white/10 text-[#c2d1b2]/70 hover:border-white/25'
      }`}
    >
      {label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Project links — handles both `links[]` (custom) and demoUrl/githubUrl
// ---------------------------------------------------------------------------
function ProjectLinks({
  project,
  onKeyPress,
}: {
  project: Project;
  onKeyPress: () => void;
}) {
  // If the project has an explicit `links` array, render those
  if (project.links && project.links.length > 0) {
    return (
      <div className="flex flex-wrap gap-3">
        {project.links.map((link) => {
          const Icon = link.type === 'demo' ? Globe : Github;
          const key = `${project.id}-${link.type}-${link.label}`;
          if (link.status === 'planned' || !link.url) {
            return (
              <span
                key={key}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-[#c2d1b2]/40"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {link.label} — soon
              </span>
            );
          }
          return (
            <a
              key={key}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onKeyPress}
              className="inline-flex items-center gap-2 rounded-full border border-[#f4b342]/30 px-3 py-1.5 text-xs font-semibold text-[#f4b342] transition hover:border-[#f4b342] hover:bg-[#f4b342]/10"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {link.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    );
  }

  // Fallback: render from demoUrl / githubUrl directly
  return (
    <div className="flex flex-wrap gap-3">
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onKeyPress}
          className="inline-flex items-center gap-2 rounded-full border border-[#f4b342]/30 px-3 py-1.5 text-xs font-semibold text-[#f4b342] transition hover:border-[#f4b342] hover:bg-[#f4b342]/10"
        >
          <Github className="h-3.5 w-3.5" aria-hidden="true" />
          GitHub
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
      {project.demoUrl && project.demoUrl !== project.githubUrl && (
        <a
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onKeyPress}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#c2d1b2]/70 transition hover:border-white/30 hover:text-white"
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          Live demo
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bento Modal — project case study / CV / contact form
// ---------------------------------------------------------------------------
function BentoModal({
  content,
  projects,
  onClose,
  onKeyPress,
  onContactSubmit,
}: {
  content: ModalContent;
  projects: Project[];
  onClose: () => void;
  onKeyPress: () => void;
  onContactSubmit: (name: string, email: string, subject: string, body: string) => void;
}) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleEmailSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!senderName || !senderEmail || !emailBody) return;
    setSending(true);
    onKeyPress();
    setTimeout(() => {
      setSending(false);
      setEmailSent(true);
      onContactSubmit(senderName, senderEmail, emailSubject, emailBody);
    }, 700);
  };

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!content) return null;

  const project =
    content.type === 'project'
      ? projects.find((p) => p.id === content.projectId) ?? null
      : null;
  const note = project ? (projectNotes[project.id] ?? null) : null;

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm px-4 py-10 overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          key="modal-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative w-full max-w-2xl rounded-sm border border-white/12 bg-[#0d100b] p-6 sm:p-8 shadow-[0_32px_64px_rgba(0,0,0,0.7)]"
        >
          <CloseButton onClick={onClose} />

          {/* ── Project case study ─────────────────────────────────────── */}
          {content.type === 'project' && project && (
            <div className="space-y-6 pr-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f4b342]">
                  Case study · {project.date}
                </p>
                <h2 className="mt-2 text-xl font-semibold leading-tight text-white sm:text-2xl">
                  {project.title}
                </h2>
              </div>

              <p className="text-sm leading-8 text-[#c2d1b2]/76">{project.content}</p>

              {note && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="border-l border-white/10 pl-4">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#c2d1b2]/40">
                      Design question
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[#d8e3cf]/85">{note.question}</p>
                  </div>
                  <div className="border-l border-white/10 pl-4">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#c2d1b2]/40">
                      Approach
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[#d8e3cf]/82">{note.approach}</p>
                  </div>
                  <div className="sm:col-span-2 border-l border-[#f4b342]/35 pl-4">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#f4b342]">
                      Implementation focus
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[#d8e3cf]/86">{note.modalFocus}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {project.techStack.map((tech) => (
                  <SkillTag key={tech} label={tech} />
                ))}
              </div>

              <ProjectLinks project={project} onKeyPress={onKeyPress} />
            </div>
          )}

          {/* ── CV: Experience + Education + Activities ─────────────────── */}
          {content.type === 'cv' && (
            <div className="space-y-8 pr-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#f4b342]">
                  Work history
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Experience &amp; Education
                </h2>
              </div>

              {/* Experience */}
              <div className="space-y-6">
                {experienceData.map((exp) => (
                  <article
                    key={`${exp.role}-${exp.company}`}
                    className="border-l border-white/10 pl-5"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">{exp.role}</h3>
                        <p className="mt-0.5 text-sm text-[#f4b342]">{exp.company}</p>
                      </div>
                      <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#c2d1b2]/42 shrink-0">
                        {exp.period}
                      </p>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#c2d1b2]/45">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {exp.location}
                    </p>
                    <ul className="mt-3 space-y-2 text-sm leading-7 text-[#c2d1b2]/70">
                      {exp.points.map((point) => (
                        <li key={point} className="flex gap-3">
                          <span
                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f4b342]"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>

              {/* Education */}
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                  <GraduationCap className="h-4 w-4 text-[#f4b342]" aria-hidden="true" />
                  Education
                </h3>
                <div className="space-y-3">
                  {educationData.map((edu) => (
                    <div
                      key={edu.degree}
                      className="rounded-sm border border-white/10 bg-white/[0.025] p-4"
                    >
                      <h4 className="font-semibold text-sm text-white">{edu.degree}</h4>
                      <p className="mt-1 text-xs leading-6 text-[#c2d1b2]/68">
                        {edu.institution}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#c2d1b2]/45">
                        <span>{edu.period}</span>
                        <span>{edu.details}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activities */}
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                  <Award className="h-4 w-4 text-[#f4b342]" aria-hidden="true" />
                  Activities
                </h3>
                <div className="space-y-3">
                  {activitiesData.map((act) => (
                    <div
                      key={act.title}
                      className="flex items-start justify-between gap-4 border-b border-white/8 pb-3 last:border-none"
                    >
                      <div>
                        <p className="font-medium text-sm text-white">{act.title}</p>
                        <p className="mt-0.5 text-xs text-[#c2d1b2]/60">{act.role}</p>
                      </div>
                      <p className="shrink-0 font-mono text-xs text-[#c2d1b2]/38">
                        {act.period}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Contact form ────────────────────────────────────────────── */}
          {content.type === 'contact' && (
            <div className="pr-6">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#f4b342]">
                Contact
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Send a message</h2>
              <p className="mt-3 mb-5 text-sm leading-7 text-[#c2d1b2]/65">
                Fastest path is direct email. The form below saves a transient local preview
                into the page's project feed — no backend, no storage.
              </p>
              <a
                href={`mailto:${aboutMeData.email}`}
                onClick={onKeyPress}
                className="inline-flex items-center gap-2 rounded-sm bg-[#c2d1b2] px-4 py-2.5 text-sm font-semibold text-[#0a0c08] transition hover:bg-white mb-7"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                {aboutMeData.email}
              </a>

              {emailSent ? (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                  <CheckCircle2 className="h-9 w-9 text-[#f4b342]" aria-hidden="true" />
                  <p className="text-base font-semibold text-white">Preview saved</p>
                  <p className="text-sm text-[#c2d1b2]/65 max-w-xs">
                    Local preview created for {senderName}. Check the retro Nokia inbox.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailSent(false);
                      setSenderName('');
                      setSenderEmail('');
                      setEmailSubject('');
                      setEmailBody('');
                    }}
                    className="mt-2 rounded-sm border border-white/12 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#c2d1b2]/40"
                  >
                    Compose another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label
                      className="block text-sm font-medium text-[#c2d1b2]/70"
                      htmlFor="modal-sender-name"
                    >
                      Name
                      <input
                        id="modal-sender-name"
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Your name"
                        required
                        className="mt-2 w-full rounded-sm border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#c2d1b2]/25 focus:border-[#c2d1b2]/45"
                      />
                    </label>
                    <label
                      className="block text-sm font-medium text-[#c2d1b2]/70"
                      htmlFor="modal-sender-email"
                    >
                      Email
                      <input
                        id="modal-sender-email"
                        type="email"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="mt-2 w-full rounded-sm border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#c2d1b2]/25 focus:border-[#c2d1b2]/45"
                      />
                    </label>
                  </div>
                  <label
                    className="block text-sm font-medium text-[#c2d1b2]/70"
                    htmlFor="modal-email-subject"
                  >
                    Subject
                    <input
                      id="modal-email-subject"
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Project inquiry"
                      className="mt-2 w-full rounded-sm border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#c2d1b2]/25 focus:border-[#c2d1b2]/45"
                    />
                  </label>
                  <label
                    className="block text-sm font-medium text-[#c2d1b2]/70"
                    htmlFor="modal-email-body"
                  >
                    Message
                    <textarea
                      id="modal-email-body"
                      value={emailBody}
                      onChange={(e) => {
                        if (e.target.value.length <= 500) setEmailBody(e.target.value);
                      }}
                      placeholder="A short note is enough..."
                      required
                      className="mt-2 h-32 w-full resize-none rounded-sm border border-white/10 bg-black/20 px-4 py-3 text-sm leading-7 text-white outline-none transition placeholder:text-[#c2d1b2]/25 focus:border-[#c2d1b2]/45"
                    />
                  </label>
                  <div className="flex items-center justify-between pt-1">
                    <p className="text-xs text-[#c2d1b2]/38">{emailBody.length}/500</p>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 rounded-sm bg-[#c2d1b2] px-5 py-2.5 text-sm font-semibold text-[#0a0c08] transition hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {sending ? 'Saving...' : 'Save preview'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Bento tile wrapper — consistent hover/focus ring behaviour
// ---------------------------------------------------------------------------
function BentoTile({
  id,
  className = '',
  onClick,
  delay = 0,
  children,
  accent = false,
  role: ariaRole,
  ariaLabel,
}: {
  id?: string;
  className?: string;
  onClick?: () => void;
  delay?: number;
  children: ReactNode;
  accent?: boolean;
  role?: string;
  ariaLabel?: string;
}) {
  const base =
    'rounded-sm border bg-[#0d100b] transition-all duration-200 flex flex-col';
  const border = accent ? 'border-[#f4b342]/22' : 'border-white/10';
  const hover = onClick
    ? accent
      ? 'cursor-pointer hover:border-[#f4b342]/50 hover:bg-[#f4b342]/[0.04] active:scale-[0.985]'
      : 'cursor-pointer hover:border-white/22 hover:bg-white/[0.025] active:scale-[0.985]'
    : '';

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay, ease: 'easeOut' }}
      className={`${base} ${border} ${hover} ${className}`}
      onClick={onClick}
      role={ariaRole}
      aria-label={ariaLabel}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') onClick();
            }
          : undefined
      }
    >
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Main exported component
// ---------------------------------------------------------------------------
export default function ModernPortfolio({
  onKeyPress,
  playSuccessSound,
  switchToRetro,
  projects,
  addCustomProject,
}: ModernPortfolioProps) {
  const [modalContent, setModalContent] = useState<ModalContent>(null);

  const openProject = useCallback((id: string) => {
    setModalContent({ type: 'project', projectId: id });
  }, []);

  const openCV = useCallback(() => setModalContent({ type: 'cv' }), []);
  const openContact = useCallback(() => setModalContent({ type: 'contact' }), []);
  const closeModal = useCallback(() => setModalContent(null), []);

  const handleContactSubmit = useCallback(
    (name: string, email: string, _subject: string, body: string) => {
      playSuccessSound();
      addCustomProject({
        id: `custom-${Date.now()}`,
        title: `Message from ${name}`,
        sender: `${name} <${email}>`,
        date: 'Just Now',
        content: body,
        techStack: ['Contact Form', 'Message Preview'],
        links: [
          {
            label: 'GitHub Profile',
            url: aboutMeData.githubUrl,
            type: 'profile',
            status: 'available',
          },
        ],
      });
    },
    [addCustomProject, playSuccessSound],
  );

  // Pull the three canonical projects by ID — custom projects are ignored in the grid
  const proj1 = projects.find((p) => p.id === 'proj-1');
  const proj2 = projects.find((p) => p.id === 'proj-2');
  const proj3 = projects.find((p) => p.id === 'proj-3');

  const note1 = proj1 ? projectNotes['proj-1'] : null;
  const note2 = proj2 ? projectNotes['proj-2'] : null;
  const note3 = proj3 ? projectNotes['proj-3'] : null;

  return (
    <>
      <main
        className="w-full max-w-[1400px] mx-auto px-4 py-6 sm:px-6 lg:px-8 text-[#d8e3cf]"
        id="modern_portfolio_root"
      >
        {/* ================================================================
            BENTO GRID  —  4 cols on lg, 2 on sm, 1 on mobile
            Row heights use auto-rows so tiles can grow to content.
        ================================================================ */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          style={{ gridAutoRows: 'minmax(160px, auto)' }}
          id="bento_grid"
        >
          {/* ── Tile 1: Hero  (lg: col-span-3, row-span-2) ────────────── */}
          <BentoTile
            id="tile_hero"
            delay={0}
            className="lg:col-span-3 lg:row-span-2 p-7 sm:p-9 justify-between gap-6"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 border-l-2 border-[#f4b342] pl-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f4b342] self-start">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f4b342] animate-pulse" aria-hidden="true" />
              Practical AI systems · Computer vision
            </div>

            <div>
              <h1 className="text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-5xl xl:text-[3.6rem]">
                {aboutMeData.name}
              </h1>
              <p className="mt-4 text-lg font-medium text-[#f4b342] sm:text-xl leading-snug">
                I build computer vision and Python AI systems that move from&nbsp;noisy&nbsp;input
                to&nbsp;working&nbsp;product.
              </p>
              <p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#c2d1b2]/72">
                {aboutMeData.notes}
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${aboutMeData.email}`}
                onClick={onKeyPress}
                className="inline-flex items-center gap-2 rounded-sm bg-[#c2d1b2] px-5 py-2.5 text-sm font-semibold text-[#0a0c08] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f4b342]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contact Tanay
              </a>
              <button
                type="button"
                onClick={() => {
                  onKeyPress();
                  switchToRetro();
                }}
                className="inline-flex items-center gap-2 rounded-sm border border-[#f4b342]/25 px-5 py-2.5 text-sm font-semibold text-[#f4b342] transition hover:bg-[#f4b342]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f4b342]"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                Retro mode
              </button>
            </div>
          </BentoTile>

          {/* ── Tile 2: Location & Socials  (lg: col-span-1, row-span-1) ─ */}
          <BentoTile id="tile_socials" delay={0.06} className="p-5 justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#c2d1b2]/35">
              Base
            </p>
            <div className="space-y-3 mt-3">
              <p className="flex items-center gap-2 text-sm text-[#c2d1b2]/78">
                <MapPin className="h-4 w-4 text-[#f4b342] shrink-0" aria-hidden="true" />
                {aboutMeData.location}
              </p>
              <a
                href={aboutMeData.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onKeyPress}
                className="flex items-center gap-2 text-sm text-[#c2d1b2]/65 hover:text-white transition"
              >
                <Linkedin className="h-4 w-4 text-[#f4b342] shrink-0" aria-hidden="true" />
                LinkedIn
              </a>
              <a
                href={aboutMeData.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onKeyPress}
                className="flex items-center gap-2 text-sm text-[#c2d1b2]/65 hover:text-white transition"
              >
                <Github className="h-4 w-4 text-[#f4b342] shrink-0" aria-hidden="true" />
                GitHub
              </a>
            </div>
          </BentoTile>

          {/* ── Tile 9: Retro Mode Toggle  (lg: col-span-1, row-span-1) ── */}
          <BentoTile
            id="tile_retro_toggle"
            delay={0.1}
            accent
            onClick={() => {
              onKeyPress();
              switchToRetro();
            }}
            ariaLabel="Switch to retro Nokia view"
            className="p-5 justify-between min-h-[160px]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#f4b342]/55 group-hover:text-[#f4b342]">
              Fun mode
            </p>
            <div className="space-y-2">
              <Smartphone className="h-8 w-8 text-[#f4b342]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#c2d1b2]/70">Open Retro Nokia</p>
              <p className="text-xs text-[#c2d1b2]/38">Boot the 3310 →</p>
            </div>
          </BentoTile>

          {/* ── Tile 3: Featured Project  (lg: col-span-2, row-span-2) ─── */}
          {proj1 && note1 && (
            <BentoTile
              id="tile_featured_project"
              delay={0.08}
              accent
              onClick={() => openProject('proj-1')}
              ariaLabel={`Open case study: ${proj1.title}`}
              className="lg:col-span-2 lg:row-span-2 p-6 justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#f4b342]">
                    Featured project
                  </p>
                  <ExternalLink
                    className="h-4 w-4 text-[#f4b342]/35"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="text-xl font-semibold leading-tight text-white">
                  {proj1.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#c2d1b2]/68">{note1.teaserFocus}</p>
              </div>
              <div className="mt-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {proj1.techStack.slice(0, 4).map((t) => (
                    <SkillTag key={t} label={t} accent />
                  ))}
                </div>
                <p className="font-mono text-[11px] text-[#f4b342]/50">
                  Click to open full case study →
                </p>
              </div>
            </BentoTile>
          )}

          {/* ── Tile 4: Project 2  (lg: col-span-1, row-span-1) ─────────── */}
          {proj2 && note2 && (
            <BentoTile
              id="tile_project2"
              delay={0.12}
              onClick={() => openProject('proj-2')}
              ariaLabel={`Open case study: ${proj2.title}`}
              className="p-5 justify-between"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c2d1b2]/35 mb-3">
                  Project
                </p>
                <h2 className="text-sm font-semibold leading-snug text-white">
                  {proj2.title}
                </h2>
                <p className="mt-2 text-xs leading-6 text-[#c2d1b2]/58">{note2.teaserFocus}</p>
              </div>
              <p className="font-mono text-[10px] text-[#f4b342]/40 mt-3">Open →</p>
            </BentoTile>
          )}

          {/* ── Tile 5: Project 3  (lg: col-span-1, row-span-1) ─────────── */}
          {proj3 && note3 && (
            <BentoTile
              id="tile_project3"
              delay={0.14}
              onClick={() => openProject('proj-3')}
              ariaLabel={`Open case study: ${proj3.title}`}
              className="p-5 justify-between"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c2d1b2]/35 mb-3">
                  Project
                </p>
                <h2 className="text-sm font-semibold leading-snug text-white">
                  {proj3.title}
                </h2>
                <p className="mt-2 text-xs leading-6 text-[#c2d1b2]/58">{note3.teaserFocus}</p>
              </div>
              <p className="font-mono text-[10px] text-[#f4b342]/40 mt-3">Open →</p>
            </BentoTile>
          )}

          {/* ── Tile 7: Experience Snapshot  (lg: col-span-1, row-span-1) ─ */}
          <BentoTile
            id="tile_experience"
            delay={0.16}
            onClick={openCV}
            ariaLabel="Open full work history and education"
            className="p-5 justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="h-4 w-4 text-[#f4b342] shrink-0" aria-hidden="true" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c2d1b2]/35">
                  Experience
                </p>
              </div>
              <h2 className="text-sm font-semibold text-white">
                {experienceData[0]?.role}
              </h2>
              <p className="mt-1 text-xs text-[#f4b342]">{experienceData[0]?.company}</p>
              <p className="mt-1 text-xs text-[#c2d1b2]/45">{experienceData[0]?.period}</p>
            </div>
            <p className="font-mono text-[10px] text-[#f4b342]/40 mt-3">
              Full history + education →
            </p>
          </BentoTile>

          {/* ── Tile 8: Contact  (lg: col-span-1, row-span-1) ────────────── */}
          <BentoTile id="tile_contact" delay={0.18} className="p-5 justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Mail className="h-4 w-4 text-[#f4b342] shrink-0" aria-hidden="true" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c2d1b2]/35">
                  Contact
                </p>
              </div>
              <p className="text-xs leading-6 text-[#c2d1b2]/58">
                Direct email or drop a local preview message.
              </p>
            </div>
            <div className="flex flex-col gap-2 mt-4">
              <a
                href={`mailto:${aboutMeData.email}`}
                onClick={onKeyPress}
                className="inline-flex items-center gap-2 rounded-sm bg-[#c2d1b2] px-3 py-2 text-xs font-semibold text-[#0a0c08] transition hover:bg-white"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email me
              </a>
              <button
                type="button"
                onClick={() => {
                  onKeyPress();
                  openContact();
                }}
                className="inline-flex items-center gap-2 rounded-sm border border-white/12 px-3 py-2 text-xs font-semibold text-[#c2d1b2]/65 transition hover:border-white/28 hover:text-white"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Send a message
              </button>
            </div>
          </BentoTile>

          {/* ── Tile 6: Skills Ribbon  (lg: col-span-4, row-span-1) ──────── */}
          <BentoTile
            id="tile_skills"
            delay={0.2}
            className="lg:col-span-4 p-5 sm:p-6"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#f4b342] mb-5">
              Stack
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c2d1b2]/35 mb-2.5">
                  Computer Vision &amp; AI
                </p>
                <div className="flex flex-wrap gap-2">
                  {cvSkills.map((s) => (
                    <SkillTag key={s} label={s} accent />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c2d1b2]/35 mb-2.5">
                  Backend &amp; Systems
                </p>
                <div className="flex flex-wrap gap-2">
                  {backendSkills.map((s) => (
                    <SkillTag key={s} label={s} />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c2d1b2]/35 mb-2.5">
                  Tools &amp; Delivery
                </p>
                <div className="flex flex-wrap gap-2">
                  {toolSkills.map((s) => (
                    <SkillTag key={s} label={s} />
                  ))}
                </div>
              </div>
            </div>

            {/* Working principles — inline under skills, breaking the stacked-card pattern */}
            <div className="mt-6 pt-5 border-t border-white/8 grid gap-4 sm:grid-cols-3">
              {workingPrinciples.map((p, i) => (
                <div key={i} className="flex gap-3">
                  <span className="font-mono text-xs text-[#f4b342]/50 shrink-0 mt-0.5">
                    0{i + 1}
                  </span>
                  <p className="text-xs leading-6 text-[#c2d1b2]/58">{p}</p>
                </div>
              ))}
            </div>
          </BentoTile>
        </div>

        {/* Footer */}
        <footer className="flex flex-col gap-4 border-t border-white/8 py-7 mt-5 text-sm text-[#c2d1b2]/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span aria-label="Copyright">©</span> 2026 Tanay Bhadade. AI engineering
            portfolio.
          </p>
          <button
            type="button"
            aria-label="Switch to retro Nokia view"
            onClick={() => {
              onKeyPress();
              switchToRetro();
            }}
            className="inline-flex items-center gap-2 text-[#f4b342] transition hover:text-white rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f4b342]"
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            Open the retro Nokia version
          </button>
        </footer>
      </main>

      {/* Modal — rendered outside main to escape stacking context */}
      {modalContent && (
        <BentoModal
          content={modalContent}
          projects={projects}
          onClose={closeModal}
          onKeyPress={onKeyPress}
          onContactSubmit={handleContactSubmit}
        />
      )}
    </>
  );
}
