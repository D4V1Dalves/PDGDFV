import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useMobile, useReducedMotion, useTouch } from '../lib/hooks';

/* ------------------------------------------------------------------ */
/* Pétalas, corações e brilhos flutuando sobre o site inteiro          */
/* ------------------------------------------------------------------ */
type P = { x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; tipo: number; cor: string; fase: number };

const CORES = ['#f0a6b2', '#ff6b86', '#e9c27d', '#fff1f3', '#d01f3c'];

function desenharCoracao(g: CanvasRenderingContext2D, s: number) {
  g.beginPath();
  g.moveTo(0, s * 0.3);
  g.bezierCurveTo(-s * 0.05, s * 0.2, -s * 0.5, s * 0.05, -s * 0.5, -s * 0.25);
  g.bezierCurveTo(-s * 0.5, -s * 0.55, -s * 0.1, -s * 0.6, 0, -s * 0.3);
  g.bezierCurveTo(s * 0.1, -s * 0.6, s * 0.5, -s * 0.55, s * 0.5, -s * 0.25);
  g.bezierCurveTo(s * 0.5, s * 0.05, s * 0.05, s * 0.2, 0, s * 0.3);
  g.fill();
}
function desenharPetala(g: CanvasRenderingContext2D, s: number) {
  g.beginPath();
  g.ellipse(0, 0, s * 0.28, s * 0.5, 0, 0, Math.PI * 2);
  g.fill();
}
function desenharBrilho(g: CanvasRenderingContext2D, s: number) {
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    g.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5);
    g.lineTo(Math.cos(a + Math.PI / 4) * s * 0.12, Math.sin(a + Math.PI / 4) * s * 0.12);
  }
  g.closePath();
  g.fill();
}

export function Particulas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mobile = useMobile();
  const reduzido = useReducedMotion();

  useEffect(() => {
    if (reduzido) return;
    const c = ref.current!;
    const g = c.getContext('2d')!;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const total = mobile ? 26 : 60;
    const mouse = { x: -999, y: -999 };
    let ultimoScroll = window.scrollY;
    let vel = 0;

    const novo = (topo = false): P => ({
      x: Math.random() * w,
      y: topo ? -20 : Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.25 + Math.random() * 0.6,
      r: (mobile ? 7 : 9) + Math.random() * 12,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.02,
      tipo: Math.floor(Math.random() * 3),
      cor: CORES[Math.floor(Math.random() * CORES.length)],
      fase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ps: P[] = Array.from({ length: total }, () => novo());

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    let t = 0;
    const loop = () => {
      t += 0.016;
      const sy = window.scrollY;
      vel = vel * 0.9 + (sy - ultimoScroll) * 0.1;
      ultimoScroll = sy;
      g.clearRect(0, 0, w, h);
      for (const p of ps) {
        // rolagem empurra as partículas, o mouse afasta
        p.y += p.vy - vel * 0.12 * (p.r / 15);
        p.x += p.vx + Math.sin(t + p.fase) * 0.35;
        p.rot += p.vr + vel * 0.0015;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          const f = (14000 - d2) / 14000;
          p.x += (dx / Math.sqrt(d2 + 1)) * f * 4;
          p.y += (dy / Math.sqrt(d2 + 1)) * f * 4;
        }
        if (p.y > h + 30) Object.assign(p, novo(true));
        if (p.y < -40) p.y = h + 20;
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.globalAlpha = 0.35 + Math.sin(t * 2 + p.fase) * 0.2;
        g.fillStyle = p.cor;
        if (p.tipo === 0) desenharCoracao(g, p.r);
        else if (p.tipo === 1) desenharPetala(g, p.r);
        else desenharBrilho(g, p.r);
        g.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [mobile, reduzido]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 mix-blend-screen" />;
}

/* ------------------------------------------------------------------ */
/* Corações que saem do cursor e explodem no clique / toque            */
/* ------------------------------------------------------------------ */
export function CoracoesCursor() {
  const touch = useTouch();
  const reduzido = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const anel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduzido) return;
    const emojis = ['♥', '❤', '✦', '♡'];
    let ultimo = 0;
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const anelPos = { ...pos };

    const solta = (x: number, y: number, n: number, forca: number) => {
      for (let i = 0; i < n; i++) {
        const s = document.createElement('span');
        s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        const ang = Math.random() * Math.PI * 2;
        const dist = forca * (0.4 + Math.random() * 0.8);
        const tam = 10 + Math.random() * (forca > 40 ? 18 : 8);
        s.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:60;pointer-events:none;font-size:${tam}px;color:${CORES[Math.floor(Math.random() * CORES.length)]};text-shadow:0 0 12px rgba(255,90,120,.7);transform:translate(-50%,-50%);will-change:transform,opacity`;
        document.body.appendChild(s);
        s.animate(
          [
            { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
            {
              transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist - 30}px)) scale(1) rotate(${(Math.random() - 0.5) * 120}deg)`,
              opacity: 0,
            },
          ],
          { duration: 700 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' },
        ).onfinish = () => s.remove();
      }
    };

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      const agora = performance.now();
      if (!touch && agora - ultimo > 70) {
        ultimo = agora;
        solta(pos.x, pos.y, 1, 26);
      }
    };
    const onDown = (e: PointerEvent) => solta(e.clientX, e.clientY, touch ? 10 : 14, 90);
    const onOver = (e: Event) => {
      const alvo = (e.target as HTMLElement).closest('a,button,[data-cursor]');
      anel.current?.classList.toggle('scale-[2.2]', !!alvo);
    };

    let raf = 0;
    const loop = () => {
      anelPos.x += (pos.x - anelPos.x) * 0.18;
      anelPos.y += (pos.y - anelPos.y) * 0.18;
      if (anel.current) anel.current.style.translate = `${anelPos.x}px ${anelPos.y}px`;
      raf = requestAnimationFrame(loop);
    };
    if (!touch) loop();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerover', onOver);
    };
  }, [touch, reduzido]);

  if (touch || reduzido) return null;
  return (
    <>
      <div ref={dot} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[70] -mt-1 -ml-1 size-2 rounded-full bg-rosa mix-blend-difference" />
      <div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[70]">
        <div ref={anel} className="-mt-5 -ml-5 size-10 rounded-full border border-rosa/70 transition-transform duration-300" />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Barra de progresso com um coraçãozinho que acompanha a rolagem      */
/* ------------------------------------------------------------------ */
export function ProgressoRolagem() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const left = useTransform(x, (v) => `${v * 100}%`);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1">
      <motion.div style={{ scaleX: x }} className="h-full origin-left bg-gradient-to-r from-rosa via-rubi to-ouro" />
      <motion.span style={{ left }} className="absolute -top-1.5 -translate-x-1/2 animate-pulsar text-sm text-rubi drop-shadow-[0_0_6px_#ff6b86]">
        ♥
      </motion.span>
    </div>
  );
}
