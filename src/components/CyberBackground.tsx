import { useEffect, useRef } from 'react';

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

interface Particle {
  x: number;
  y: number;
  z: number;
  opacity: number;
  speed: number;
  size: number;
}

const PARTICLE_COUNT = 55;
const GRID_COLS = 22;
const GRID_ROWS = 18;
const FOV = 420;

// Neon green palette
const GRID_COLOR_NEAR = 'rgba(74,222,128,0.45)';
const GRID_COLOR_FAR = 'rgba(74,222,128,0.04)';
const GLOW_COLOR = 'rgba(74,222,128,0.18)';
const PARTICLE_COLOR = 'rgba(134,239,172,';

// ---------------------------------------------------------------------------
// Helper: lerp
// ---------------------------------------------------------------------------
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check user motion preference
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ------------------------------------------------------------------
    // Resize handler
    // ------------------------------------------------------------------
    let W = 0;
    let H = 0;
    function resize() {
      W = canvas!.width = canvas!.offsetWidth;
      H = canvas!.height = canvas!.offsetHeight;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // ------------------------------------------------------------------
    // Mouse parallax
    // ------------------------------------------------------------------
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    function onMouseMove(e: MouseEvent) {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;  // -1 to 1
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }
    if (!prefersReduced) {
      window.addEventListener('mousemove', onMouseMove);
    }

    // ------------------------------------------------------------------
    // Particles
    // ------------------------------------------------------------------
    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * 2000 - 1000,
      y: Math.random() * 1000 - 500,
      z: Math.random() * 1500 + 200,
      opacity: Math.random(),
      speed: 0.2 + Math.random() * 0.4,
      size: 0.5 + Math.random() * 1.2,
    }));

    // ------------------------------------------------------------------
    // Terrain wave state
    // ------------------------------------------------------------------
    let tick = 0;

    // ------------------------------------------------------------------
    // Draw
    // ------------------------------------------------------------------
    function project(
      x3: number,
      y3: number,
      z3: number,
      cx: number,
      cy: number,
    ): [number, number, number] {
      const scale = FOV / (FOV + z3);
      return [cx + x3 * scale, cy + y3 * scale, scale];
    }

    function drawGrid() {
      const cx = W / 2 + mouseX * 30;
      const cy = H * 0.68 + mouseY * 12;

      const cellW = 80;
      const cellH = 55;
      const totalW = cellW * GRID_COLS;
      const totalH = cellH * GRID_ROWS;

      // Draw horizontal lines (rows)
      for (let row = 0; row <= GRID_ROWS; row++) {
        ctx!.beginPath();
        for (let col = 0; col <= GRID_COLS; col++) {
          const gx = col * cellW - totalW / 2;
          const gy = row * cellH - totalH * 0.2;

          // Wave deformation — height depends on distance from centre
          const waveDist = Math.sqrt(
            ((col / GRID_COLS) - 0.5) ** 2 + ((row / GRID_ROWS) - 0.5) ** 2,
          );
          const waveAmp = prefersReduced ? 0 : 18;
          const gz =
            row * 18 +
            Math.sin(waveDist * 6 - tick * 0.9) * waveAmp +
            Math.sin((col / GRID_COLS) * 9 - tick * 0.6) * (waveAmp * 0.5);

          const [px, py] = project(gx, gy, gz, cx, cy);
          if (col === 0) ctx!.moveTo(px, py);
          else ctx!.lineTo(px, py);
        }
        // Fade colour by depth
        const alpha = lerp(0.04, 0.45, row / GRID_ROWS);
        ctx!.strokeStyle = `rgba(74,222,128,${alpha})`;
        ctx!.lineWidth = row > GRID_ROWS - 3 ? 0.5 : 0.7;
        ctx!.stroke();
      }

      // Draw vertical lines (cols)
      for (let col = 0; col <= GRID_COLS; col++) {
        ctx!.beginPath();
        for (let row = 0; row <= GRID_ROWS; row++) {
          const gx = col * cellW - totalW / 2;
          const gy = row * cellH - totalH * 0.2;

          const waveDist = Math.sqrt(
            ((col / GRID_COLS) - 0.5) ** 2 + ((row / GRID_ROWS) - 0.5) ** 2,
          );
          const waveAmp = prefersReduced ? 0 : 18;
          const gz =
            row * 18 +
            Math.sin(waveDist * 6 - tick * 0.9) * waveAmp +
            Math.sin((col / GRID_COLS) * 9 - tick * 0.6) * (waveAmp * 0.5);

          const [px, py] = project(gx, gy, gz, cx, cy);
          if (row === 0) ctx!.moveTo(px, py);
          else ctx!.lineTo(px, py);
        }
        const alpha = lerp(0.03, 0.28, col / GRID_COLS);
        ctx!.strokeStyle = `rgba(74,222,128,${alpha})`;
        ctx!.lineWidth = 0.6;
        ctx!.stroke();
      }
    }

    function drawParticles() {
      const cx = W / 2;
      const cy = H / 2;
      for (const p of particles) {
        if (!prefersReduced) {
          p.z -= p.speed * 0.8;
          p.opacity += 0.004 * (Math.random() - 0.5);
          p.opacity = Math.max(0.05, Math.min(0.85, p.opacity));
          if (p.z < 1) {
            p.z = 1400;
            p.x = Math.random() * 2000 - 1000;
            p.y = Math.random() * 800 - 400;
          }
        }
        const [px, py, scale] = project(p.x, p.y, p.z, cx, cy);
        const r = p.size * scale * 2.5;
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        ctx!.beginPath();
        ctx!.arc(px, py, Math.max(0.3, r), 0, Math.PI * 2);
        ctx!.fillStyle = `${PARTICLE_COLOR}${(p.opacity * 0.7).toFixed(2)})`;
        ctx!.fill();
      }
    }

    function drawGlowBehindPhone() {
      const cx = W / 2;
      const cy = H / 2 + mouseY * 8;
      // Large soft glow
      const grad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, W * 0.32);
      grad.addColorStop(0, GLOW_COLOR);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx!.fillStyle = grad;
      ctx!.beginPath();
      ctx!.ellipse(cx, cy, W * 0.32, H * 0.34, 0, 0, Math.PI * 2);
      ctx!.fill();
    }

    // ------------------------------------------------------------------
    // Raf loop
    // ------------------------------------------------------------------
    let rafId = 0;
    function frame() {
      ctx!.clearRect(0, 0, W, H);

      // Smooth parallax
      if (!prefersReduced) {
        mouseX = lerp(mouseX, targetMouseX, 0.06);
        mouseY = lerp(mouseY, targetMouseY, 0.06);
        tick += 0.015;
      }

      // Background
      ctx!.fillStyle = '#060a05';
      ctx!.fillRect(0, 0, W, H);

      // Atmospheric vertical fog gradient
      const fog = ctx!.createLinearGradient(0, 0, 0, H);
      fog.addColorStop(0, 'rgba(6,10,5,0.0)');
      fog.addColorStop(0.45, 'rgba(6,10,5,0.0)');
      fog.addColorStop(1, 'rgba(6,10,5,0.82)');
      ctx!.fillStyle = fog;
      ctx!.fillRect(0, 0, W, H);

      drawGlowBehindPhone();
      drawGrid();
      drawParticles();

      // Scanline overlay (cheap, always visible for aesthetics)
      const sl = ctx!.createLinearGradient(0, 0, 0, H);
      sl.addColorStop(0, 'rgba(0,0,0,0.03)');
      sl.addColorStop(0.5, 'rgba(0,0,0,0)');
      sl.addColorStop(1, 'rgba(0,0,0,0.03)');
      ctx!.fillStyle = sl;
      for (let y = 0; y < H; y += 4) {
        ctx!.fillRect(0, y, W, 1.5);
      }

      rafId = requestAnimationFrame(frame);
    }

    frame();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      style={{ display: 'block' }}
    />
  );
}

// ---------------------------------------------------------------------------
// Glowing podium ring — rendered as CSS below the phone
// ---------------------------------------------------------------------------
export function GlowingPodium() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto"
      style={{ width: 'min(94vw,390px)' }}
    >
      {/* Outer glow halo */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: '-22px',
          width: '88%',
          height: '28px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(74,222,128,0.55) 0%, rgba(74,222,128,0.12) 55%, transparent 100%)',
          filter: 'blur(6px)',
        }}
      />
      {/* Inner crisp neon ring */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: '-14px',
          width: '72%',
          height: '14px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(74,222,128,0.7) 0%, rgba(74,222,128,0.25) 60%, transparent 100%)',
          filter: 'blur(3px)',
        }}
      />
      {/* Podium platform disc */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: '-10px',
          width: '62%',
          height: '8px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(134,239,172,0.35) 0%, transparent 80%)',
        }}
      />
    </div>
  );
}

// Exports for type-checking
export type { Particle };
// ensure unused vars don't cause lint errors
void GRID_COLOR_NEAR;
void GRID_COLOR_FAR;
