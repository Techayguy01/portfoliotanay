import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PhoneMenuId, Project } from '../types';
import { aboutMeData, educationData, experienceData, skillsData } from '../data';
import { playBlip, playNokiaTune, playSuccessSound } from '../utils/audio';
import RetroFlowchart from './RetroFlowchart';

interface PhoneScreenProps {
  currentMenu: PhoneMenuId;
  setCurrentMenu: (menu: PhoneMenuId) => void;
  isMuted: boolean;
  backlightOn: boolean;
  setBacklightOn: (on: boolean) => void;
  keyInputSignal: { key: string; timestamp: number } | null;
  onKeyPress: () => void;
  projects: Project[];
  addCustomProject: (project: Project) => void;
}

type ContactAction = 'email' | 'github' | 'linkedin' | 'telegram';
type SkillTab = 'AI' | 'SYSTEMS' | 'TOOLS';

const menuItems: Array<{ id: PhoneMenuId; label: string; hint: string }> = [
  { id: 'about', label: 'About', hint: 'profile + experience' },
  { id: 'projects', label: 'Projects', hint: 'selected AI work' },
  { id: 'skills', label: 'Skills', hint: 'stack summary' },
  { id: 'contact', label: 'Contact', hint: 'email + links' },
];

const contactActions: Array<{ id: ContactAction; label: string; hint: string }> = [
  { id: 'email', label: 'Email Tanay', hint: aboutMeData.email },
  { id: 'github', label: 'GitHub', hint: 'Open profile' },
  { id: 'linkedin', label: 'LinkedIn', hint: 'Connect professionally' },
  { id: 'telegram', label: 'Write telegram', hint: 'local message preview' },
];

const skillTabs: SkillTab[] = ['AI', 'SYSTEMS', 'TOOLS'];

export default function PhoneScreen({
  currentMenu,
  setCurrentMenu,
  isMuted,
  backlightOn,
  setBacklightOn,
  keyInputSignal,
  onKeyPress,
  projects,
  addCustomProject,
}: PhoneScreenProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeSkillTab, setActiveSkillTab] = useState<SkillTab>('AI');
  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [smsFrom, setSmsFrom] = useState('');
  const [smsBody, setSmsBody] = useState('');
  const [sendingSms, setSendingSms] = useState(false);
  const [startupStep, setStartupStep] = useState(0);
  const [bootState, setBootState] = useState<'reaching' | 'connected'>('reaching');
  const [timeStr, setTimeStr] = useState('');
  const lastProcessedRef = useRef<number>(0);
  const cancelTuneRef = useRef<(() => void) | null>(null);
  const contentViewportRef = useRef<HTMLDivElement>(null);

  const activeListLength = useMemo(() => {
    if (currentMenu === 'home') return menuItems.length;
    if (currentMenu === 'projects') return Math.max(projects.length, 1);
    if (currentMenu === 'skills') return Math.max(getSkillsForTab(activeSkillTab).length, 1);
    if (currentMenu === 'contact') return contactActions.length;
    return 1;
  }, [activeSkillTab, currentMenu, projects.length]);

  useEffect(() => {
    setSelectedIndex(0);
    setActiveProject(null);
    setContactFormOpen(false);
    setSmsSent(false);
    scrollViewportToTop();
  }, [currentMenu]);

  useEffect(() => {
    scrollViewportToTop();
  }, [activeProject, activeSkillTab, contactFormOpen, smsSent]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        `${now.getHours().toString().padStart(2, '0')}:${now
          .getMinutes()
          .toString()
          .padStart(2, '0')}`,
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Boot sequence runs once on mount only — isMuted changes must NOT restart it
  const isMutedRef = useRef(isMuted);
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    let cancelTune: (() => void) | undefined;
    const tuneTimeout = setTimeout(() => {
      cancelTune = playNokiaTune(isMutedRef.current);
      cancelTuneRef.current = cancelTune;
    }, 120);

    const logoTimeout = setTimeout(() => {
      setStartupStep(1);
      setBootState('connected');
      playBlip(isMutedRef.current);
    }, 650);

    const doneTimeout = setTimeout(() => {
      setStartupStep(2);
    }, 1450);

    return () => {
      clearTimeout(tuneTimeout);
      clearTimeout(logoTimeout);
      clearTimeout(doneTimeout);
      if (cancelTune) cancelTune();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally mount-only

  useEffect(() => {
    if (!keyInputSignal || startupStep < 2) return;
    if (keyInputSignal.timestamp === lastProcessedRef.current) return;
    lastProcessedRef.current = keyInputSignal.timestamp;
    handleMappedKey(keyInputSignal.key);
  }, [
    activeProject,
    activeSkillTab,
    contactFormOpen,
    currentMenu,
    keyInputSignal,
    projects,
    selectedIndex,
    startupStep,
  ]);

  function getSkillsForTab(tab: SkillTab) {
    if (tab === 'AI') {
      return skillsData.filter((skill) =>
        ['OpenCV', 'Image Processing', 'Object Detection', 'Feature Extraction', 'PyTorch & CNNs', 'TensorFlow & Keras'].includes(skill.name),
      );
    }
    if (tab === 'SYSTEMS') {
      return skillsData.filter((skill) => ['FastAPI', 'Python', 'SQL', 'React', 'JavaScript'].includes(skill.name));
    }
    return skillsData.filter((skill) => !getSkillsForTab('AI').includes(skill) && !getSkillsForTab('SYSTEMS').includes(skill));
  }

  function handleMappedKey(key: string) {
    if (key === '0' || key === 'BACK') {
      goBack();
      return;
    }

    if (currentMenu === 'home' && ['1', '2', '3', '4'].includes(key)) {
      setCurrentMenu(menuItems[Number(key) - 1].id);
      return;
    }

    if (currentMenu === 'skills' && ['1', '2', '3'].includes(key)) {
      setActiveSkillTab(skillTabs[Number(key) - 1]);
      setSelectedIndex(0);
      return;
    }

    if (key === 'UP' || key === '2') {
      setSelectedIndex((prev) => (prev - 1 + activeListLength) % activeListLength);
      scrollViewportBy(-72);
      return;
    }

    if (key === 'DOWN' || key === '8') {
      setSelectedIndex((prev) => (prev + 1) % activeListLength);
      scrollViewportBy(72);
      return;
    }

    if (currentMenu === 'skills' && (key === 'LEFT' || key === '4' || key === 'RIGHT' || key === '6')) {
      const current = skillTabs.indexOf(activeSkillTab);
      const delta = key === 'LEFT' || key === '4' ? -1 : 1;
      setActiveSkillTab(skillTabs[(current + delta + skillTabs.length) % skillTabs.length]);
      setSelectedIndex(0);
      return;
    }

    if (key === 'SELECT' || key === '5' || key === 'ENTER') {
      selectCurrent();
    }
  }

  function selectCurrent() {
    if (currentMenu === 'home') {
      setCurrentMenu(menuItems[selectedIndex].id);
      return;
    }

    if (currentMenu === 'projects' && projects[selectedIndex]) {
      setActiveProject(projects[selectedIndex]);
      return;
    }

    if (currentMenu === 'contact') {
      runContactAction(contactActions[selectedIndex].id);
    }
  }

  function scrollViewportBy(top: number) {
    contentViewportRef.current?.scrollBy({ top, behavior: 'smooth' });
  }

  function scrollViewportToTop() {
    requestAnimationFrame(() => {
      contentViewportRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  function goBack() {
    if (activeProject) {
      setActiveProject(null);
      return;
    }
    if (contactFormOpen || smsSent) {
      setContactFormOpen(false);
      setSmsSent(false);
      return;
    }
    if (currentMenu !== 'home') {
      setCurrentMenu('home');
      return;
    }
  }

  function runContactAction(action: ContactAction) {
    onKeyPress();
    if (action === 'email') {
      window.location.href = `mailto:${aboutMeData.email}`;
    } else if (action === 'github') {
      window.open(aboutMeData.githubUrl, '_blank');
    } else if (action === 'linkedin') {
      window.open(aboutMeData.linkedinUrl, '_blank');
    } else {
      setContactFormOpen(true);
    }
  }

  function handleSmsSubmit(event: FormEvent) {
    event.preventDefault();
    if (!smsFrom || !smsBody) return;

    setSendingSms(true);
    playBlip(isMuted);

    setTimeout(() => {
      setSendingSms(false);
      setSmsSent(true);
      playSuccessSound(isMuted);
      addCustomProject({
        id: `sms-${Date.now()}`,
        title: `Telegram from ${smsFrom}`,
        sender: smsFrom,
        date: 'Just Now',
        content: smsBody,
        techStack: ['Retro Contact', 'Local Preview'],
        links: [
          {
            label: 'GitHub Profile',
            url: aboutMeData.githubUrl,
            type: 'profile',
            status: 'available',
          },
        ],
      });
    }, 700);
  }

  const screenBg = backlightOn ? 'bg-[#c2d1b2]' : 'bg-[#8a9a7a]';

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden ${screenBg} font-mono text-[#0f380f] transition-colors duration-150`}
      id="lcd_screen_container"
    >
      <div className="pointer-events-none absolute inset-0 z-30 bg-linear-to-tr from-transparent via-white/5 to-white/10" />
      <div className="pointer-events-none absolute inset-0 z-30 scanlines opacity-10" />

      {startupStep < 2 ? (
        <BootScreen
          bootState={bootState}
          onSkip={() => {
            onKeyPress();
            if (cancelTuneRef.current) cancelTuneRef.current();
            setStartupStep(2);
          }}
        />
      ) : (
        <div className="relative z-10 flex h-full flex-col p-2.5">
          <StatusBar timeStr={timeStr} backlightOn={backlightOn} setBacklightOn={setBacklightOn} />

          <div
            ref={contentViewportRef}
            className="nokia-scroll min-h-0 flex-1 overflow-y-auto pr-1"
            id="screen_content_viewport"
          >
            {currentMenu === 'home' && (
              <HomeView selectedIndex={selectedIndex} setSelectedIndex={setSelectedIndex} setCurrentMenu={setCurrentMenu} />
            )}
            {currentMenu === 'about' && <AboutView />}
            {currentMenu === 'projects' && (
              <ProjectsView
                projects={projects}
                selectedIndex={selectedIndex}
                setSelectedIndex={setSelectedIndex}
                activeProject={activeProject}
                setActiveProject={setActiveProject}
                onKeyPress={onKeyPress}
              />
            )}
            {currentMenu === 'skills' && (
              <SkillsView
                activeSkillTab={activeSkillTab}
                setActiveSkillTab={setActiveSkillTab}
                selectedIndex={selectedIndex}
                setSelectedIndex={setSelectedIndex}
              />
            )}
            {currentMenu === 'contact' && (
              <ContactView
                selectedIndex={selectedIndex}
                setSelectedIndex={setSelectedIndex}
                contactFormOpen={contactFormOpen}
                setContactFormOpen={setContactFormOpen}
                smsSent={smsSent}
                setSmsSent={setSmsSent}
                smsFrom={smsFrom}
                setSmsFrom={setSmsFrom}
                smsBody={smsBody}
                setSmsBody={setSmsBody}
                sendingSms={sendingSms}
                handleSmsSubmit={handleSmsSubmit}
                runContactAction={runContactAction}
              />
            )}
          </div>

          <div className="mt-1.5 flex items-center justify-between border-t border-[#0f380f]/20 pt-1.5 text-[14px] font-black">
            <button
              type="button"
              aria-label="Back / Clear"
              onClick={goBack}
              className="rounded px-1.5 py-1 hover:bg-[#0f380f]/10"
            >
              C Back
            </button>
            <button
              type="button"
              aria-label="Select / OK"
              onClick={selectCurrent}
              className="rounded px-1.5 py-1 hover:bg-[#0f380f]/10"
            >
              OK Select
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BootScreen({ bootState, onSkip }: { bootState: 'reaching' | 'connected'; onSkip: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-between bg-[#c2d1b2] px-4 py-6 text-center">
      <div className="text-[13px] font-black uppercase tracking-widest text-[#0f380f]/55">GSM boot</div>
      <div className="flex flex-col items-center gap-4">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="font-pixel text-[22px] font-black tracking-[4px] text-[#0f380f]"
        >
          NOKIA
        </motion.div>
        <motion.div
          animate={bootState === 'connected' ? { y: [0, -2, 2, 0] } : { y: 0 }}
          className="rounded border-2 border-[#0f380f] px-4 py-3 text-[16px] font-black"
        >
          Connecting People
        </motion.div>
      </div>
      <button
        onClick={onSkip}
        className="rounded border border-[#0f380f]/35 bg-[#0f380f]/10 px-4 py-2 text-[13px] font-black uppercase"
      >
        Skip intro
      </button>
    </div>
  );
}

function StatusBar({
  timeStr,
  backlightOn,
  setBacklightOn,
}: {
  timeStr: string;
  backlightOn: boolean;
  setBacklightOn: (on: boolean) => void;
}) {
  return (
    <div className="mb-2 flex items-center justify-between border-b-2 border-[#0f380f]/20 pb-1.5 text-[14px] font-black">
      <span className="tracking-widest">TANAY.CO</span>
      <button
        type="button"
        aria-label={backlightOn ? 'Dim screen backlight' : 'Turn on screen backlight'}
        onClick={() => setBacklightOn(!backlightOn)}
        className="rounded bg-[#0f380f]/10 px-2 py-0.5 text-[12px] uppercase"
      >
        {backlightOn ? 'Light on' : 'Dim'}
      </button>
      <time dateTime={timeStr} aria-label={`Current time: ${timeStr}`}>{timeStr}</time>
    </div>
  );
}

function ScreenTitle({ children, meta }: { children: ReactNode; meta?: string }) {
  return (
    <div className="mb-2.5 rounded-sm bg-[#0f380f] px-2.5 py-2 text-[#c2d1b2]">
      <h2 className="text-[18px] font-black uppercase leading-none">{children}</h2>
      {meta && <p className="mt-1 text-[12px] font-bold opacity-75">{meta}</p>}
    </div>
  );
}

function HomeView({
  selectedIndex,
  setSelectedIndex,
  setCurrentMenu,
}: {
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  setCurrentMenu: (menu: PhoneMenuId) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="rounded-sm border border-[#0f380f]/20 bg-[#0f380f]/5 p-3">
        <p className="text-[13px] font-black uppercase text-black/60">Bonus mode</p>
        <p className="mt-1 text-[20px] font-black leading-tight">{aboutMeData.role}</p>
        <p className="mt-1 text-[14px] font-bold text-black/70">Press 1-4 for instant access.</p>
      </div>

      <div className="space-y-1.5">
        {menuItems.map((item, index) => {
          const isSelected = selectedIndex === index;
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedIndex(index);
                setCurrentMenu(item.id);
              }}
              className={`w-full rounded-sm border px-3 py-2.5 text-left transition ${
                isSelected ? 'border-[#0f380f] bg-[#0f380f] text-[#c2d1b2]' : 'border-[#0f380f]/15 bg-[#0f380f]/5'
              }`}
            >
              <span className="block text-[18px] font-black leading-none">
                {index + 1}. {item.label}
              </span>
              <span className={`mt-1 block text-[13px] font-bold ${isSelected ? 'text-[#c2d1b2]/75' : 'text-black/62'}`}>
                {item.hint}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AboutView() {
  return (
    <div className="space-y-3">
      <ScreenTitle meta={aboutMeData.location}>About</ScreenTitle>
      <div className="flex gap-3 rounded-sm border border-[#0f380f]/20 bg-[#0f380f]/5 p-2.5">
        <img
          src={aboutMeData.avatarUrl}
          alt="Tanay Bhadade"
          className="h-24 w-20 shrink-0 rounded-sm border border-[#0f380f]/30 object-cover grayscale"
          referrerPolicy="no-referrer"
        />
        <div>
          <p className="text-[18px] font-black leading-tight">{aboutMeData.name}</p>
          <p className="mt-1 inline-block rounded bg-[#0f380f]/10 px-2 py-1 text-[14px] font-black">{aboutMeData.role}</p>
        </div>
      </div>
      <p className="rounded-sm border border-[#0f380f]/15 bg-[#0f380f]/5 p-3 text-[16px] font-bold leading-7 text-black/88">
        {aboutMeData.notes}
      </p>

      <ScreenTitle>Experience</ScreenTitle>
      {experienceData.map((experience) => (
        <div key={`${experience.role}-${experience.company}`} className="rounded-sm border border-[#0f380f]/15 bg-[#0f380f]/5 p-3">
          <p className="text-[16px] font-black leading-tight">{experience.role}</p>
          <p className="mt-1 text-[14px] font-black text-black/75">{experience.company}</p>
          <p className="mt-1 text-[13px] font-bold text-black/58">{experience.period}</p>
        </div>
      ))}

      <ScreenTitle>Education</ScreenTitle>
      {educationData.slice(0, 2).map((education) => (
        <div key={education.degree} className="rounded-sm border border-[#0f380f]/15 bg-[#0f380f]/5 p-3">
          <p className="text-[15px] font-black leading-tight">{education.degree}</p>
          <p className="mt-1 text-[13px] font-bold text-black/70">{education.institution}</p>
        </div>
      ))}
    </div>
  );
}

function ProjectsView({
  projects,
  selectedIndex,
  setSelectedIndex,
  activeProject,
  setActiveProject,
  onKeyPress,
}: {
  projects: Project[];
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  onKeyPress: () => void;
}) {
  if (activeProject) {
    return (
      <div className="space-y-3">
        <ScreenTitle meta={activeProject.date}>{activeProject.title}</ScreenTitle>
        <p className="rounded-sm border border-[#0f380f]/15 bg-[#0f380f]/5 p-3 text-[16px] font-bold leading-7 text-black/88">
          {activeProject.content}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {activeProject.techStack.map((tech) => (
            <span key={tech} className="rounded bg-[#0f380f]/12 px-2 py-1 text-[13px] font-black">
              {tech}
            </span>
          ))}
        </div>
        {/* System architecture flowchart */}
        <RetroFlowchart projectId={activeProject.id} />
        <div className="space-y-1.5">
          {(activeProject.links ?? []).map((link) =>
            link.url ? (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onKeyPress}
                className="block rounded-sm bg-[#0f380f] px-3 py-2 text-[15px] font-black text-[#c2d1b2]"
              >
                Open {link.label}
              </a>
            ) : (
              <span key={link.label} className="block rounded-sm border border-[#0f380f]/15 px-3 py-2 text-[14px] font-black text-black/48">
                {link.label} coming soon
              </span>
            ),
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <ScreenTitle meta={`${projects.length} messages`}>Projects</ScreenTitle>
      {projects.map((project, index) => {
        const isSelected = selectedIndex === index;
        return (
          <button
            key={project.id}
            onClick={() => {
              setSelectedIndex(index);
              setActiveProject(project);
            }}
            className={`w-full rounded-sm border p-3 text-left transition ${
              isSelected ? 'border-[#0f380f] bg-[#0f380f] text-[#c2d1b2]' : 'border-[#0f380f]/15 bg-[#0f380f]/5'
            }`}
          >
            <span className="block text-[17px] font-black leading-tight">{project.title}</span>
            <span className={`mt-1 block text-[13px] font-bold ${isSelected ? 'text-[#c2d1b2]/70' : 'text-black/58'}`}>
              {project.date} - OK to open
            </span>
          </button>
        );
      })}
    </div>
  );
}

function SkillsView({
  activeSkillTab,
  setActiveSkillTab,
  selectedIndex,
  setSelectedIndex,
}: {
  activeSkillTab: SkillTab;
  setActiveSkillTab: (tab: SkillTab) => void;
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
}) {
  const skills =
    activeSkillTab === 'AI'
      ? skillsData.filter((skill) =>
          ['OpenCV', 'Image Processing', 'Object Detection', 'Feature Extraction', 'PyTorch & CNNs', 'TensorFlow & Keras'].includes(skill.name),
        )
      : activeSkillTab === 'SYSTEMS'
        ? skillsData.filter((skill) => ['FastAPI', 'Python', 'SQL', 'React', 'JavaScript'].includes(skill.name))
        : skillsData.filter((skill) => !['OpenCV', 'Image Processing', 'Object Detection', 'Feature Extraction', 'PyTorch & CNNs', 'TensorFlow & Keras', 'FastAPI', 'Python', 'SQL', 'React', 'JavaScript'].includes(skill.name));

  return (
    <div className="space-y-2">
      <ScreenTitle meta="1/2/3 switches tabs">Skills</ScreenTitle>
      <div className="grid grid-cols-3 gap-1.5">
        {skillTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveSkillTab(tab);
              setSelectedIndex(0);
            }}
            className={`rounded-sm px-2 py-2 text-[13px] font-black ${
              activeSkillTab === tab ? 'bg-[#0f380f] text-[#c2d1b2]' : 'bg-[#0f380f]/8'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        {skills.map((skill, index) => {
          const isSelected = selectedIndex === index;
          return (
            <button
              key={skill.name}
              onClick={() => setSelectedIndex(index)}
              className={`w-full rounded-sm border p-2.5 text-left ${
                isSelected ? 'border-[#0f380f] bg-[#0f380f] text-[#c2d1b2]' : 'border-[#0f380f]/15 bg-[#0f380f]/5'
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="text-[16px] font-black">{skill.name}</span>
                <span className="shrink-0 text-[13px] font-black">{skill.level}/5</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ContactView({
  selectedIndex,
  setSelectedIndex,
  contactFormOpen,
  setContactFormOpen,
  smsSent,
  setSmsSent,
  smsFrom,
  setSmsFrom,
  smsBody,
  setSmsBody,
  sendingSms,
  handleSmsSubmit,
  runContactAction,
}: {
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  contactFormOpen: boolean;
  setContactFormOpen: (open: boolean) => void;
  smsSent: boolean;
  setSmsSent: (sent: boolean) => void;
  smsFrom: string;
  setSmsFrom: (value: string) => void;
  smsBody: string;
  setSmsBody: (value: string) => void;
  sendingSms: boolean;
  handleSmsSubmit: (event: FormEvent) => void;
  runContactAction: (action: ContactAction) => void;
}) {
  if (smsSent) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-3 text-center">
        <p className="text-[20px] font-black">Telegram saved</p>
        <p className="text-[15px] font-bold leading-6 text-black/68">Local preview added to the project inbox.</p>
        <button
          onClick={() => {
            setSmsSent(false);
            setContactFormOpen(false);
          }}
          className="rounded-sm bg-[#0f380f] px-4 py-2 text-[15px] font-black text-[#c2d1b2]"
        >
          Back to contacts
        </button>
      </div>
    );
  }

  if (contactFormOpen) {
    return (
      <form onSubmit={handleSmsSubmit} className="space-y-2">
        <ScreenTitle meta="local preview only">Telegram</ScreenTitle>
        <label className="block text-[14px] font-black" htmlFor="sms-from-input">
          From
          <input
            id="sms-from-input"
            type="text"
            value={smsFrom}
            onChange={(event) => setSmsFrom(event.target.value.slice(0, 32))}
            className="mt-1 w-full rounded-sm border border-[#0f380f]/25 bg-[#0f380f]/5 px-2 py-2 text-[16px] font-bold outline-none"
            required
          />
        </label>
        <label className="block text-[14px] font-black" htmlFor="sms-body-input">
          Message
          <textarea
            id="sms-body-input"
            value={smsBody}
            onChange={(event) => setSmsBody(event.target.value.slice(0, 160))}
            className="mt-1 h-24 w-full resize-none rounded-sm border border-[#0f380f]/25 bg-[#0f380f]/5 px-2 py-2 text-[16px] font-bold leading-6 outline-none"
            required
          />
        </label>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setContactFormOpen(false)}
            className="rounded-sm border border-[#0f380f]/20 px-3 py-2 text-[14px] font-black"
          >
            Cancel
          </button>
          <button type="submit" disabled={sendingSms} className="rounded-sm bg-[#0f380f] px-3 py-2 text-[14px] font-black text-[#c2d1b2] disabled:opacity-50">
            {sendingSms ? 'Sending...' : 'Save'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-2">
      <ScreenTitle meta="OK opens selected link">Contact</ScreenTitle>
      {contactActions.map((action, index) => {
        const isSelected = selectedIndex === index;
        return (
          <button
            key={action.id}
            onClick={() => {
              setSelectedIndex(index);
              runContactAction(action.id);
            }}
            className={`w-full rounded-sm border p-3 text-left ${
              isSelected ? 'border-[#0f380f] bg-[#0f380f] text-[#c2d1b2]' : 'border-[#0f380f]/15 bg-[#0f380f]/5'
            }`}
          >
            <span className="block text-[17px] font-black">{action.label}</span>
            <span className={`mt-1 block text-[13px] font-bold ${isSelected ? 'text-[#c2d1b2]/70' : 'text-black/58'}`}>
              {action.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
