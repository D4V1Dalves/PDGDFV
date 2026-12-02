import { motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';
import { faixaCorrida, hero } from '../content';
import { useTouch } from '../lib/hooks';

const FRUTAS = [
  { e: '🍓', x: '78%', y: '34%', s: 'text-5xl md:text-7xl', d: 0.9 },
  { e: '🍒', x: '84%', y: '14%', s: 'text-4xl md:text-6xl', d: 1.4 },
  { e: '❤️', x: '90%', y: '62%', s: 'text-3xl md:text-5xl', d: 0.6 },
  { e: '🍓', x: '70%', y: '82%', s: 'text-3xl md:text-5xl', d: 1.8 },
  { e: '🫐', x: '40%', y: '90%', s: 'text-3xl md:text-4xl', d: 1.2 },
  { e: '💗', x: '48%', y: '8%', s: 'text-2xl md:text-4xl', d: 2.2 },
  { e: '🍯', x: '4%', y: '48%', s: 'text-3xl md:text-5xl', d: 1.6 },
  { e: '🌷', x: '60%', y: '48%', s: 'text-2xl md:text-3xl', d: 2.6 },
];

function Letra({ c, i, mx, my, prof }: { c: string; i: number; mx: MotionValue<number>; my: MotionValue<number>; prof: number }) {
  const x = useTransform(mx, (v) => v * prof * (1 + (i % 3) * 0.4));
  const y = useTransform(my, (v) => v * prof * (1 + (i % 2) * 0.5));
  return (
    <motion.span
      className="inline-block will-change-transform"
      style={{ x, y }}
      initial={{ y: '110%', rotateX: -90, opacity: 0 }}
      animate={{ y: 0, rotateX: 0, opacity: 1 }}
      transition={{ delay: 0.15 + i * 0.06, type: 'spring', stiffness: 90, damping: 14 }}
      whileHover={{ y: -18, rotate: (i % 2 ? 1 : -1) * 8, color: '#f0a6b2', transition: { type: 'spring', stiffness: 400, damping: 10 } }}
    >
      {c === ' ' ? ' ' : c}
    </motion.span>
  );
}

export function Hero({ entrou }: { entrou: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const touch = useTouch();
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });

  useEffect(() => {
    // Desktop: segue o mouse. Celular: segue a inclinação do aparelho, quando disponível
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mx.set((e.clientX / innerWidth - 0.5) * 2);
      my.set((e.clientY / innerHeight - 0.5) * 2);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(Math.max(-1, Math.min(1, e.gamma / 30)) * 0.4);
      my.set(Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 0.4);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, [mx, my]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yTitulo = useTransform(scrollYProgress, [0, 1], ['0%', '45%']);
  const escala = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const opac = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const yFundo = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const rotFundo = useTransform(scrollYProgress, [0, 1], [0, 40]);

  const [l1, l2] = hero.titulo;

  return (
    <section ref={ref} className="granulado relative flex min-h-[100svh] items-center overflow-hidden bg-vinho [perspective:900px]">
      {/* camada de fundo: brilhos e um coração gigante girando devagar */}
      <motion.div aria-hidden style={{ y: yFundo, rotate: rotFundo }} className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 size-[140vmax] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent,#d01f3c22,transparent,#e9c27d1a,transparent,#f0a6b222,transparent)] animate-girar-lento" />
        <div className="absolute -top-40 -left-40 size-[60vmax] rounded-full bg-rubi/25 blur-[120px]" />
        <div className="absolute -right-40 -bottom-40 size-[55vmax] rounded-full bg-rosa/15 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-display text-[90vmin] leading-none text-rubi/10">♥</div>
      </motion.div>

      {/* frutinhas vermelhas em profundidades diferentes */}
      {FRUTAS.map((f, i) => (
        <Fruta key={i} {...f} mx={mx} my={my} prog={scrollYProgress} i={i} touch={touch} />
      ))}

      <motion.div style={{ y: yTitulo, scale: escala, opacity: opac }} className="relative z-10 mx-auto w-full max-w-7xl px-5 py-24 md:px-10">
        <motion.p
          initial={{ opacity: 0, x: -30 }}
          animate={entrou ? { opacity: 1, x: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-mao text-2xl text-rosa md:text-4xl"
        >
          {hero.dedicatoria} <span className="inline-block animate-pulsar">🍓</span>
        </motion.p>

        <h1 className="mt-4 font-display font-extrabold leading-[0.82] text-creme uppercase [text-shadow:0_10px_60px_rgba(208,31,60,.45)]" aria-label={`${l1} ${l2}`}>
          <span className="block overflow-hidden pb-2 text-[30vw] md:text-[19vw] lg:text-[15rem]" aria-hidden>
            {entrou && [...l1].map((c, i) => <Letra key={i} c={c} i={i} mx={mx} my={my} prof={10} />)}
          </span>
          <span className="block overflow-hidden pb-2 text-[22vw] md:text-[15vw] lg:text-[12.5rem]" aria-hidden>
            {entrou && [...l2].map((c, i) => <Letra key={i} c={c} i={i + l1.length} mx={mx} my={my} prof={18} />)}
          </span>
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <ul className="space-y-1 text-lg text-creme/85 md:text-xl">
            {hero.linhas.map((l, i) => (
              <motion.li
                key={l}
                initial={{ opacity: 0, filter: 'blur(10px)', x: -20 }}
                animate={entrou ? { opacity: 1, filter: 'blur(0px)', x: 0 } : {}}
                transition={{ delay: 1 + i * 0.25, duration: 0.8 }}
              >
                {l}
              </motion.li>
            ))}
          </ul>
          <motion.a
            href="#coracao"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={entrou ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 1.8, type: 'spring' }}
            className="group relative grid size-32 shrink-0 place-items-center self-start rounded-full border border-creme/40 text-center text-xs tracking-[0.2em] text-creme uppercase transition-colors hover:border-rosa hover:bg-rosa hover:text-vinho md:size-40 md:self-auto"
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 animate-girar-lento" aria-hidden>
              <defs>
                <path id="circulo" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text className="fill-current text-[9px] tracking-[0.2em]">
                <textPath href="#circulo" textLength="236" lengthAdjust="spacing">
                  {hero.botao} ♥ {hero.botao} ♥
                </textPath>
              </text>
            </svg>
            <span className="text-3xl transition-transform group-hover:translate-y-1">↓</span>
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}

function Fruta({ e, x, y, s, d, mx, my, prog, i, touch }: (typeof FRUTAS)[number] & { mx: MotionValue<number>; my: MotionValue<number>; prog: MotionValue<number>; i: number; touch: boolean }) {
  const px = useTransform(mx, (v) => v * -40 * d);
  const py = useTransform(my, (v) => v * -40 * d);
  const sy = useTransform(prog, [0, 1], [0, -300 * d]);
  const yy = useTransform([py, sy] as MotionValue<number>[], ([a, b]: number[]) => a + b);
  return (
    <motion.div aria-hidden className={`pointer-events-auto absolute z-[5] select-none ${s}`} style={{ left: x, top: y, x: px, y: yy }}>
      <motion.div
        drag={!touch}
        dragSnapToOrigin
        whileDrag={{ scale: 1.4 }}
        animate={{ y: [0, -18, 0], rotate: [0, i % 2 ? 12 : -12, 0] }}
        transition={{ duration: 3 + d, repeat: Infinity, ease: 'easeInOut' }}
        className="cursor-grab drop-shadow-[0_10px_20px_rgba(0,0,0,.35)] active:cursor-grabbing"
      >
        {e}
      </motion.div>
    </motion.div>
  );
}

/* Faixa corrida que inclina e acelera com a velocidade da rolagem */
export function FaixaCorrida() {
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { stiffness: 200, damping: 50 });
  const skew = useTransform(vel, [-3000, 0, 3000], [8, 0, -8]);
  const itens = [...faixaCorrida, ...faixaCorrida];
  const linha = (rev: boolean, cls: string) => (
    <motion.div style={{ skewY: skew }} className={`flex overflow-hidden py-4 ${cls}`}>
      <motion.div
        className="flex shrink-0 gap-10 pr-10 font-display text-4xl font-bold whitespace-nowrap uppercase md:text-6xl"
        animate={{ x: rev ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {[...itens, ...itens].map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t} <span className="animate-pulsar text-rosa">♥</span>
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
  return (
    <div className="relative z-10 -my-6 rotate-[-2deg] overflow-hidden" aria-hidden>
      {linha(false, 'bg-rubi text-creme shadow-[0_0_60px_#d01f3c80]')}
      {linha(true, '-mt-2 rotate-[3deg] bg-creme text-vinho')}
    </div>
  );
}
