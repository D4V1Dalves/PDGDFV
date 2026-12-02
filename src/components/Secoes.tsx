import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DATA_INICIO, DATA_UM_ANO, contador, devocional, historia, reparo } from '../content';
import { useNow } from '../lib/hooks';

/* Linhas de título que sobem de dentro de uma máscara ao entrar na tela */
export function TituloMascara({ linhas, className = '' }: { linhas: readonly string[]; className?: string }) {
  return (
    <h2 className={`font-display font-extrabold leading-[0.88] uppercase ${className}`}>
      {linhas.map((l, i) => (
        <span key={l} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block"
            initial={{ y: '105%', rotate: 4 }}
            whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.9, delay: i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

export function Capitulo({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.p
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className={`mb-6 flex items-center gap-3 font-mao text-2xl md:text-3xl ${className}`}
    >
      <span className="inline-block h-px w-10 bg-current opacity-50" />
      {children}
    </motion.p>
  );
}

/* ------------------------------------------------------------------ */
/* História: página de caderno, poema que acende linha por linha       */
/* ------------------------------------------------------------------ */
function LinhaPoema({ texto, i, total, prog }: { texto: string; i: number; total: number; prog: MotionValue<number> }) {
  const a = 0.15 + (i / total) * 0.55;
  const opacity = useTransform(prog, [a, a + 0.08], [0.15, 1]);
  const x = useTransform(prog, [a, a + 0.08], [-24, 0]);
  const ultima = i === total - 1;
  return (
    <motion.p style={{ opacity, x }} className={`font-mao leading-[1.6] ${ultima ? 'text-5xl text-rubi md:text-6xl' : 'text-3xl text-vinho md:text-5xl'}`}>
      {texto}
      {ultima && <span className="ml-2 inline-block animate-pulsar">♥</span>}
    </motion.p>
  );
}

export function Historia() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yRabisco = useTransform(scrollYProgress, [0, 1], [120, -160]);
  const rot = useTransform(scrollYProgress, [0, 1], [-15, 25]);
  const yPapel = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-creme py-28 text-vinho md:py-40">
      {/* pauta de caderno + margem vermelha */}
      <motion.div
        aria-hidden
        style={{ y: yPapel }}
        className="absolute -inset-y-20 inset-x-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_47px,#9fb7d633_47px,#9fb7d633_48px)]"
      />
      <div aria-hidden className="absolute inset-y-0 left-6 w-px bg-rubi/40 md:left-[8vw]" />
      <div aria-hidden className="absolute inset-y-0 left-8 w-px bg-rubi/20 md:left-[calc(8vw+6px)]" />

      {/* rabiscos de aula que flutuam com parallax */}
      <motion.div aria-hidden style={{ y: yRabisco, rotate: rot }} className="pointer-events-none absolute top-20 right-[6%] font-mao text-5xl text-rubi/50 md:text-7xl">
        L ♥ D
      </motion.div>
      <motion.svg aria-hidden style={{ y: yRabisco }} viewBox="0 0 200 200" className="pointer-events-none absolute bottom-24 left-[60%] w-32 text-rubi/40 md:w-52">
        <motion.path
          d="M100 170 C 20 110, 20 40, 70 40 C 90 40, 100 60, 100 70 C 100 60, 110 40, 130 40 C 180 40, 180 110, 100 170 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        />
      </motion.svg>
      <motion.p aria-hidden style={{ y: yRabisco }} className="pointer-events-none absolute top-1/2 left-[3%] -rotate-12 font-mao text-3xl text-vinho/30 md:text-4xl">
        kkkk
      </motion.p>

      <div className="relative mx-auto grid max-w-7xl gap-16 px-10 md:grid-cols-2 md:px-[12vw] lg:px-10">
        <div>
          <Capitulo className="text-rubi">{historia.capitulo}</Capitulo>
          <TituloMascara linhas={historia.titulo} className="text-6xl md:text-8xl" />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-8 inline-block -rotate-2 bg-ouro/60 px-3 py-1 text-lg md:text-xl"
          >
            {historia.apoio}
          </motion.p>
        </div>
        <div className="md:pt-24">
          {historia.poema.map((l, i) => (
            <LinhaPoema key={l} texto={l} i={i} total={historia.poema.length} prog={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Eu reparo: cartões que andam para o lado enquanto se rola           */
/* ------------------------------------------------------------------ */
function CartaoInclina({ item, i }: { item: (typeof reparo.itens)[number]; i: number }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const brilhoX = useMotionValue(50);
  const brilhoY = useMotionValue(50);
  const brilho = useTransform([brilhoX, brilhoY] as MotionValue<number>[], ([x, y]: number[]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,.35), transparent 55%)`);
  const escuro = i % 2 === 0;

  return (
    <motion.article
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * 22);
        rx.set(-(py - 0.5) * 22);
        brilhoX.set(px * 100);
        brilhoY.set(py * 100);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={`relative flex h-[62svh] max-h-[560px] w-[80vw] shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] p-7 shadow-2xl sm:w-[420px] md:p-10 ${
        escuro ? 'bg-vinho text-creme' : 'bg-creme text-vinho'
      }`}
    >
      <motion.div aria-hidden style={{ background: brilho }} className="pointer-events-none absolute inset-0" />
      <div aria-hidden className={`absolute -right-10 -bottom-16 font-display text-[16rem] leading-none font-extrabold ${escuro ? 'text-white/5' : 'text-vinho/5'}`}>
        ♥
      </div>
      <div className="relative flex items-start justify-between">
        <p className={`font-mao text-3xl ${escuro ? 'text-rosa' : 'text-rubi'}`}>{item.nome}</p>
        <motion.span
          className="text-5xl md:text-6xl"
          animate={{ y: [0, -10, 0], rotate: [0, 10, -6, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, delay: i * 0.3 }}
        >
          {item.emoji}
        </motion.span>
      </div>
      <div className="relative">
        <h3 className="font-display text-5xl leading-[0.95] font-extrabold uppercase md:text-6xl">{item.titulo}</h3>
        <p className={`mt-5 text-base leading-relaxed md:text-lg ${escuro ? 'text-creme/80' : 'text-vinho/80'}`}>{item.texto}</p>
      </div>
    </motion.article>
  );
}

export function Reparo() {
  const ref = useRef<HTMLElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const [distancia, setDistancia] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0.08, 0.95], [0, -distancia]);
  const xSuave = useSpring(x, { stiffness: 120, damping: 30 });
  const fundoX = useTransform(scrollYProgress, [0, 1], ['10%', '-60%']);

  useEffect(() => {
    const medir = () => {
      if (!trilho.current) return;
      setDistancia(Math.max(0, trilho.current.scrollWidth - window.innerWidth + 40));
    };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  return (
    <section ref={ref} className="relative h-[420svh] bg-rubi">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <motion.div aria-hidden style={{ x: fundoX }} className="pointer-events-none absolute top-1/2 -translate-y-1/2 font-display text-[45vh] leading-none font-extrabold whitespace-nowrap text-white/[0.06] uppercase">
          em cada pedacinho em cada pedacinho
        </motion.div>
        <div className="relative px-6 pt-10 md:px-[7vw]">
          <Capitulo className="text-rosa">{reparo.capitulo}</Capitulo>
          <TituloMascara linhas={reparo.titulo} className="text-5xl text-creme md:text-8xl" />
        </div>
        <motion.div ref={trilho} style={{ x: xSuave }} className="relative mt-8 flex gap-6 px-6 md:mt-12 md:gap-10 md:px-[7vw]">
          {reparo.itens.map((it, i) => (
            <CartaoInclina key={it.nome} item={it} i={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Devocional: raios de luz e partículas subindo                      */
/* ------------------------------------------------------------------ */
function PalavraAcende({ palavra, i, total, prog }: { palavra: string; i: number; total: number; prog: MotionValue<number> }) {
  const a = 0.25 + (i / total) * 0.4;
  const opacity = useTransform(prog, [a, a + 0.04], [0.2, 1]);
  const color = useTransform(prog, [a, a + 0.04], ['#f3eadb', palavra.match(/crescer|bonitas|você/i) ? '#e9c27d' : '#f3eadb']);
  return (
    <motion.span style={{ opacity, color }} className="inline-block">
      {palavra}&nbsp;
    </motion.span>
  );
}

export function Devocional() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rot = useTransform(scrollYProgress, [0, 1], [-60, 120]);
  const escala = useTransform(scrollYProgress, [0, 0.5, 1], [0.6, 1.1, 0.8]);
  const palavras = devocional.texto.split(' ');

  return (
    <section ref={ref} className="granulado relative overflow-hidden bg-verde py-32 text-center text-creme md:py-48">
      <motion.div aria-hidden style={{ rotate: rot }} className="absolute top-1/2 left-1/2 size-[180vmax] -translate-x-1/2 -translate-y-1/2 bg-[repeating-conic-gradient(from_0deg,#ffffff10_0deg_6deg,transparent_6deg_18deg)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#e9c27d40,transparent_60%)]" />
      {Array.from({ length: 24 }).map((_, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute bottom-0 size-1.5 rounded-full bg-ouro/70 shadow-[0_0_10px_#e9c27d]"
          style={{ left: `${(i * 37) % 100}%` }}
          animate={{ y: [0, -900], opacity: [0, 1, 0] }}
          transition={{ duration: 6 + (i % 5), repeat: Infinity, delay: (i % 8) * 0.7, ease: 'easeOut' }}
        />
      ))}

      <div className="relative mx-auto max-w-4xl px-6">
        <p className="font-mao text-3xl text-ouro">{devocional.apoio}</p>
        <motion.div style={{ scale: escala }} className="my-6 text-7xl drop-shadow-[0_0_30px_#e9c27d] md:text-9xl">
          {devocional.simbolo}
        </motion.div>
        <TituloMascara linhas={devocional.titulo} className="text-6xl md:text-9xl" />
        <p className="mx-auto mt-10 max-w-2xl text-xl leading-relaxed md:text-3xl">
          {palavras.map((p, i) => (
            <PalavraAcende key={i} palavra={p} i={i} total={palavras.length} prog={scrollYProgress} />
          ))}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Contador: números que viram, anel do primeiro ano                   */
/* ------------------------------------------------------------------ */
function Digito({ valor, rotulo }: { valor: number; rotulo: string }) {
  const txt = String(valor).padStart(2, '0');
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex gap-1">
        {[...txt].map((d, i) => (
          <div key={i} className="relative h-[1.1em] w-[0.62em] overflow-hidden rounded-lg bg-white/10 font-display text-6xl font-extrabold text-creme shadow-inner backdrop-blur sm:text-7xl md:text-9xl">
            <motion.span
              key={d}
              initial={{ y: '-100%', rotateX: 90 }}
              animate={{ y: 0, rotateX: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="absolute inset-0 grid place-items-center"
            >
              {d}
            </motion.span>
            <div className="absolute inset-x-0 top-1/2 h-px bg-black/20" />
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs tracking-[0.3em] text-creme/70 uppercase">{rotulo}</p>
    </div>
  );
}

export function Contador() {
  const agora = useNow(1000);
  const passou = agora >= DATA_UM_ANO.getTime();
  const alvo = passou ? agora - DATA_UM_ANO.getTime() : DATA_UM_ANO.getTime() - agora;
  const dias = Math.floor(alvo / 864e5);
  const horas = Math.floor((alvo % 864e5) / 36e5);
  const min = Math.floor((alvo % 36e5) / 6e4);
  const seg = Math.floor((alvo % 6e4) / 1e3);
  const juntos = Math.floor((agora - DATA_INICIO.getTime()) / 864e5);
  const pct = Math.min(1, (agora - DATA_INICIO.getTime()) / (DATA_UM_ANO.getTime() - DATA_INICIO.getTime()));
  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <section className="relative overflow-hidden bg-noite py-28 text-center text-creme md:py-40">
      {/* céu estrelado */}
      {Array.from({ length: 60 }).map((_, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute size-[2px] rounded-full bg-white"
          style={{ left: `${(i * 53) % 100}%`, top: `${(i * 29) % 100}%` }}
          animate={{ opacity: [0.1, 1, 0.1], scale: [1, 1.8, 1] }}
          transition={{ duration: 2 + (i % 4), repeat: Infinity, delay: (i % 10) * 0.3 }}
        />
      ))}
      <div className="relative mx-auto max-w-6xl px-5">
        <p className="font-mao text-2xl text-rosa md:text-3xl">{contador.apoio}</p>
        <TituloMascara linhas={contador.titulo} className="mt-4 text-5xl md:text-8xl" />

        <div className="relative mx-auto my-12 size-44 md:size-56">
          <svg viewBox="0 0 100 100" className="size-full -rotate-90">
            <circle cx="50" cy="50" r={R} fill="none" stroke="#ffffff1a" strokeWidth="3" />
            <motion.circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="url(#grad-anel)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              whileInView={{ strokeDashoffset: C * (1 - pct) }}
              viewport={{ once: true }}
              transition={{ duration: 2.2, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="grad-anel">
                <stop offset="0" stopColor="#f0a6b2" />
                <stop offset="1" stopColor="#e9c27d" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div>
              <p className="animate-pulsar text-3xl text-rubi">♥</p>
              <p className="font-display text-5xl font-extrabold md:text-6xl">{juntos}</p>
              <p className="text-xs tracking-widest text-creme/60 uppercase">dias juntos</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-5 sm:gap-8 md:gap-12">
          <Digito valor={dias} rotulo="dias" />
          <Digito valor={horas} rotulo="horas" />
          <Digito valor={min} rotulo="minutos" />
          <Digito valor={seg} rotulo="segundos" />
        </div>
        <p className="mt-12 text-lg text-creme/85 md:text-xl">{passou ? contador.rodapeDepois : contador.rodape}</p>
      </div>
    </section>
  );
}
