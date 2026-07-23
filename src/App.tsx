import { useEffect, useState } from 'react';
import PhoneScreen from './components/PhoneScreen';
import ModernPortfolio from './components/ModernPortfolio';
import CyberBackground, { GlowingPodium } from './components/CyberBackground';
import { PhoneMenuId, Project } from './types';
import { projectsData } from './data';
import { playBlip, playSuccessSound } from './utils/audio';
import { Volume2, VolumeX, Layout, Smartphone } from 'lucide-react';

export default function App() {
  const [currentMenu, setCurrentMenu] = useState<PhoneMenuId>('home');
  const [isMuted, setIsMuted] = useState(false);
  const [backlightOn, setBacklightOn] = useState(true);
  const [keyInputSignal, setKeyInputSignal] = useState<{ key: string; timestamp: number } | null>(null);
  const [isTunePlaying, setIsTunePlaying] = useState(false);
  const [activeKeysPressed, setActiveKeysPressed] = useState<Record<string, boolean>>({});
  const [isRetroMode, setIsRetroMode] = useState(false);

  // Projects state
  const [projects, setProjects] = useState<Project[]>(projectsData);

  const addCustomProject = (newProj: Project) => {
    setProjects(prev => [newProj, ...prev]);
  };

  // Auto-switch to modern view on small screens for ideal readability
  useEffect(() => {
    if (window.innerWidth < 500) {
      setIsRetroMode(false);
    }
  }, []);

  // Trigger sound and update state on keypress
  const handleKeyTrigger = (keyName: string) => {
    playBlip(isMuted);
    setKeyInputSignal({ key: keyName, timestamp: Date.now() });

    // Transient key active feedback
    setActiveKeysPressed(prev => ({ ...prev, [keyName]: true }));
    setTimeout(() => {
      setActiveKeysPressed(prev => ({ ...prev, [keyName]: false }));
    }, 150);
  };

  // Boot sequence and Nokia tune are handled entirely inside PhoneScreen
  // isTunePlaying state is kept in App for potential future use
  const _unusedTune = [isTunePlaying, setIsTunePlaying]; void _unusedTune;

  // Physical Keyboard Listener mapping to physical Nokia actions
  useEffect(() => {
    const handlePhysicalKeyDown = (e: KeyboardEvent) => {
      // Skip if typing in form input
      const activeEl = document.activeElement;
      if (activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.getAttribute('contenteditable') === 'true'
      )) {
        return;
      }

      let mappedKey: string | null = null;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          mappedKey = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          mappedKey = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          mappedKey = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          mappedKey = 'RIGHT';
          break;
        case 'Enter':
        case ' ':
          mappedKey = 'SELECT';
          break;
        case 'Backspace':
        case 'Escape':
          mappedKey = 'BACK';
          break;
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
        case '0':
        case '*':
        case '#':
          mappedKey = e.key;
          break;
        case 'm':
        case 'M':
          setIsMuted(prev => !prev);
          return;
        case 'l':
        case 'L':
          setBacklightOn(prev => !prev);
          return;
      }

      if (mappedKey) {
        // Prevent window scrolling with arrows/space inside application
        if (['UP', 'DOWN', 'LEFT', 'RIGHT', 'SELECT', 'BACK'].includes(mappedKey) || e.key === ' ') {
          e.preventDefault();
        }
        handleKeyTrigger(mappedKey);
      }
    };

    window.addEventListener('keydown', handlePhysicalKeyDown);
    return () => window.removeEventListener('keydown', handlePhysicalKeyDown);
  }, [isMuted]);

  return (
    <div
      className={`min-h-screen flex flex-col items-center overflow-y-auto transition-colors duration-500 relative ${
        isRetroMode
          ? 'justify-start sm:justify-center p-2 sm:p-6 md:p-8 text-[#94a57e] selection:bg-[#94a57e] selection:text-[#0f100d]'
          : 'justify-start p-2 sm:p-4 md:p-6 bg-[#0a0c08] text-[#c2d1b2] selection:bg-[#c2d1b2] selection:text-[#0a0c08] w-full'
      }`}
      id="app_root_layout"
      style={isRetroMode ? { backgroundColor: '#060a05' } : undefined}
    >
      {/* Full-screen cyber background (retro mode only) */}
      {isRetroMode && (
        <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
          <CyberBackground />
        </div>
      )}

      {/* Top header bar */}
      <div
        className={`w-full max-w-[1550px] px-2 sm:px-4 flex justify-between items-center gap-3 mb-3 sm:mb-6 z-40 border-b pb-3 sm:pb-4 transition-all duration-300 ${
          isRetroMode ? 'border-[#4ade80]/15' : 'border-[#c2d1b2]/10'
        }`}
        id="global_mode_header"
      >
        <div className="flex items-center gap-3">
          <span
            className={`font-mono text-xs uppercase tracking-widest font-black hidden sm:inline ${
              isRetroMode ? 'text-[#4ade80]' : 'text-[#c2d1b2]/80'
            }`}
          >
            TANAY BHADADE // PORTFOLIO
          </span>
          <button
            type="button"
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            onClick={() => {
              playBlip(isMuted);
              setIsMuted((prev) => !prev);
            }}
            className={`p-1.5 rounded-sm border transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs font-black uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isRetroMode
                ? 'border-[#4ade80]/20 hover:border-[#4ade80] text-[#4ade80] focus-visible:outline-[#4ade80]'
                : 'border-[#c2d1b2]/20 hover:border-[#c2d1b2] text-[#c2d1b2] bg-[#c2d1b2]/5 hover:bg-[#c2d1b2]/10 focus-visible:outline-[#c2d1b2]'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-red-400 animate-pulse" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#f4b342]" aria-hidden="true" />
            )}
            <span className="hidden md:inline">{isMuted ? 'Unmute' : 'Mute'}</span>
          </button>
        </div>

        {/* Mode switching button */}
        <button
          type="button"
          aria-label={isRetroMode ? 'Switch to modern website view' : 'Switch to retro Nokia view'}
          onClick={() => {
            playBlip(isMuted);
            setIsRetroMode(!isRetroMode);
          }}
          className={`flex items-center gap-2 px-3 py-2 sm:px-4 rounded-sm text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isRetroMode
              ? 'bg-[#4ade80]/10 hover:bg-[#4ade80]/20 border border-[#4ade80] text-[#4ade80] focus-visible:outline-[#4ade80]'
              : 'bg-[#c2d1b2] hover:bg-white border border-[#c2d1b2] text-[#0a0c08] font-bold focus-visible:outline-[#c2d1b2]'
          }`}
        >
          {isRetroMode ? (
            <Layout className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Smartphone className="w-4 h-4" aria-hidden="true" />
          )}
          {isRetroMode ? 'MODERN WEBSITE' : 'RETRO NOKIA'}
        </button>
      </div>

      {isRetroMode ? (
        /* RETRO NOKIA SIMULATOR VIEW */
        <div
          className="relative flex flex-col items-center justify-center w-full max-w-lg py-1 sm:py-4 z-10"
          id="retro_simulator_panel"
        >
          {/* High-Fidelity Phone Container */}
          <div
            className="relative w-[min(94vw,390px)] h-[min(78svh,690px)] min-h-[560px] bg-gradient-to-b from-[#cbd2c0] via-[#b6bfa9] to-[#9fa992] rounded-[34px] sm:rounded-[40px] p-2 sm:p-2.5 pb-4 sm:pb-6 shadow-[0_30px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(74,222,128,0.12)] border-2 border-[#8a947d] flex flex-col justify-between select-none shrink-0"
            id="nokia_bezel_frame"
          >
            {/* Screen */}
            <div
              className="w-full flex-1 min-h-0 bg-[#1a1c16] p-1 shadow-inner rounded-xl overflow-hidden relative"
              id="lcd_screen_outer_bezel"
            >
              <PhoneScreen
                currentMenu={currentMenu}
                setCurrentMenu={setCurrentMenu}
                isMuted={isMuted}
                backlightOn={backlightOn}
                setBacklightOn={setBacklightOn}
                keyInputSignal={keyInputSignal}
                onKeyPress={() => playBlip(isMuted)}
                projects={projects}
                addCustomProject={addCustomProject}
              />
            </div>

            {/* Physical keypad */}
            <div
              className="flex flex-col items-center justify-center gap-2 sm:gap-3 mt-2.5 sm:mt-3.5 px-1 sm:px-2"
              id="phone_keypad_container"
            >
              {/* Soft keys row */}
              <div className="flex justify-between items-center w-full max-w-[260px]" id="symmetric_actions_row">
                <button
                  type="button"
                  aria-label="Back / Clear"
                  onClick={() => handleKeyTrigger('BACK')}
                  className={`w-14 h-9 bg-[#353930] hover:bg-[#43483e] active:scale-95 border-b-[3px] border-r border-[#1a1c16] rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer shadow-md ${
                    activeKeysPressed['BACK'] ? 'bg-[#1a1c16]' : ''
                  }`}
                >
                  <span className="text-[10px] text-white font-bold tracking-wider font-mono leading-none" aria-hidden="true">C</span>
                  <span className="text-[6px] text-white/55 font-bold uppercase tracking-wider font-mono mt-0.5" aria-hidden="true">Back</span>
                </button>

                <button
                  type="button"
                  aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
                  onClick={() => {
                    playBlip(isMuted);
                    setIsMuted((prev) => !prev);
                  }}
                  className="w-14 h-9 bg-[#353930] hover:bg-[#43483e] active:scale-95 border-b-[3px] border-l border-[#1a1c16] rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer shadow-md"
                >
                  <span className="text-[10px] text-white font-bold tracking-wider font-mono leading-none" aria-hidden="true">
                    {isMuted ? 'MUTE' : 'SND'}
                  </span>
                  <span className="text-[6px] text-white/55 font-bold uppercase tracking-wider font-mono mt-0.5" aria-hidden="true">
                    {isMuted ? 'OFF' : 'ON'}
                  </span>
                </button>
              </div>

              {/* D-pad */}
              <div className="relative w-32 h-24 sm:h-28 flex items-center justify-center" id="joystick_pad">
                <button
                  type="button"
                  aria-label="Navigate up"
                  onClick={() => handleKeyTrigger('UP')}
                  className={`absolute top-0 w-10 h-6 bg-[#2d302a] hover:bg-[#3b3f36] rounded-t-lg border border-[#1a1c16] border-b-0 flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-md ${
                    activeKeysPressed['UP'] ? 'bg-[#1a1c16]' : ''
                  }`}
                >
                  <span className="text-[9px] text-white/80 font-bold" aria-hidden="true">▲</span>
                </button>

                <button
                  type="button"
                  aria-label="Navigate down"
                  onClick={() => handleKeyTrigger('DOWN')}
                  className={`absolute bottom-0 w-10 h-6 bg-[#2d302a] hover:bg-[#3b3f36] rounded-b-lg border border-[#1a1c16] border-t-0 flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-md ${
                    activeKeysPressed['DOWN'] ? 'bg-[#1a1c16]' : ''
                  }`}
                >
                  <span className="text-[9px] text-white/80 font-bold" aria-hidden="true">▼</span>
                </button>

                <button
                  type="button"
                  aria-label="Select / OK"
                  onClick={() => handleKeyTrigger('SELECT')}
                  className={`w-11 h-11 bg-[#86efac] hover:bg-white text-[#1a1c16] rounded-full border border-[#1a1c16] flex items-center justify-center shadow-lg active:scale-90 transition-all cursor-pointer z-10 ${
                    activeKeysPressed['SELECT'] ? 'scale-95' : ''
                  }`}
                >
                  <span className="text-[9px] font-black tracking-wide font-mono text-[#1a1c16]" aria-hidden="true">OK</span>
                </button>
              </div>
            </div>
          </div>

          {/* Glowing podium below phone */}
          <GlowingPodium />

          <p className="text-[10px] text-center text-[#4ade80]/50 mt-6 sm:mt-8 max-w-xs leading-normal z-10">
            Keys: 1–4 menu · ▲▼ scroll · OK select · C back
          </p>
        </div>
      ) : (
        /* MODERN FULL-WIDTH PORTFOLIO VIEW */
        <ModernPortfolio
          isMuted={isMuted}
          onKeyPress={() => playBlip(isMuted)}
          playSuccessSound={() => playSuccessSound(isMuted)}
          switchToRetro={() => {
            playBlip(isMuted);
            setIsRetroMode(true);
          }}
          projects={projects}
          addCustomProject={addCustomProject}
        />
      )}

    </div>
  );
}
