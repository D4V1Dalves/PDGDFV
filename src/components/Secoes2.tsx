import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { album, carta, ceu, citacao, futuro, musicas, rodape, temasMusica } from '../content';
import { useAudio } from '../lib/audio';
import { useTouch } from '../lib/hooks';
import { Capitulo, TituloMascara } from './Secoes';

/* Explosão de corações a partir de um ponto (usada na carta e na surpresa) */
function chuvaDeCoracoes(x: number, y: number, n = 40) {
  const cores = ['#ff3b5c', '#f0a6b2', '#e9c27d', '#fff1f3'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = i % 3 ? '♥' : '✦';
    const ang = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 320;
    s.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:90;pointer-events:none;font-size:${14 + Math.random() * 26}px;color:${cores[i % cores.length]};text-shadow:0 0 14px #ff5c7a`;
    document.body.appendChild(s);
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.2) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist * 1.1}px), calc(-50% + ${Math.sin(ang) * dist + 200}px)) scale(.8)`, opacity: 0 },
      ],
      { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.15,.8,.3,1)' },
    ).onfinish = () => s.remove();
  }
}

/* ------------------------------------------------------------------ */
/* Álbum: polaroides espalhadas, com parallax, arrastáveis, ampliáveis */
/* ------------------------------------------------------------------ */
const POSICOES = [
  { rot: -8, cls: 'md:col-start-1 md:row-start-1', vel: 80 },
  { rot: 6, cls: 'md:col-start-2 md:row-start-1 md:mt-40', vel: -60 },
  { rot: -4, cls: 'md:col-start-3 md:row-start-1 md:mt-12', vel: 120 },
  { rot: 9, cls: 'md:col-start-4 md:row-start-1 md:mt-56', vel: -100 },
];

function Polaroide({ foto, i, prog, abrir, touch }: { foto: (typeof album.fotos)[number]; i: number; prog: MotionValue<number>; abrir: () => void; touch: boolean }) {
  const p = POSICOES[i % POSICOES.length];
  const y = useTransform(prog, [0, 1], [p.vel, -p.vel]);
  return (
    <motion.div style={{ y }} className={p.cls}>
      <motion.button
        drag={!touch}
        dragElastic={0.4}
        dragSnapToOrigin={false}
        whileDrag={{ scale: 1.08, rotate: 0, zIndex: 30 }}
        whileHover={{ scale: 1.05, rotate: 0, zIndex: 20 }}
        initial={{ opacity: 0, y: 80, rotate: p.rot * 2 }}
        whileInView={{ opacity: 1, y: 0, rotate: p.rot }}
        viewport={{ once: true, margin: '-5% 0px' }}
        transition={{ type: 'spring', stiffness: 80, damping: 14, delay: i * 0.1 }}
        onTap={abrir}
        className="relative block w-full cursor-grab bg-white p-3 pb-16 text-left shadow-[0_25px_50px_-12px_rgba(60,10,20,.5)] active:cursor-grabbing"
        aria-label={`Ampliar foto: ${foto.legenda}`}
      >
        <span aria-hidden className="absolute -top-4 left-1/2 h-8 w-24 -translate-x-1/2 rotate-[-4deg] bg-rosa/60 backdrop-blur-sm" />
        <img src={foto.src} alt={foto.legenda} loading="lazy" draggable={false} className="aspect-[4/5] w-full object-cover" />
        <span className="absolute inset-x-3 bottom-3 font-mao text-2xl leading-tight text-vinho">{foto.legenda}</span>
      </motion.button>
    </motion.div>
  );
}

export function Album() {
  const ref = useRef<HTMLElement>(null);
  const touch = useTouch();
  const [aberta, setAberta] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const xTitulo = useTransform(scrollYProgress, [0, 1], ['8%', '-25%']);

  useEffect(() => {
    if (aberta === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberta(null);
      if (e.key === 'ArrowRight') setAberta((a) => ((a ?? 0) + 1) % album.fotos.length);
      if (e.key === 'ArrowLeft') setAberta((a) => ((a ?? 0) - 1 + album.fotos.length) % album.fotos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberta]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-creme py-28 text-vinho md:py-40">
      <motion.p aria-hidden style={{ x: xTitulo }} className="pointer-events-none absolute top-10 font-display text-[22vw] leading-none font-extrabold whitespace-nowrap text-vinho/[0.05] uppercase">
        pedacinhos de nós
      </motion.p>
      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <Capitulo className="text-rubi">{album.capitulo}</Capitulo>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <TituloMascara linhas={[album.titulo]} className="text-6xl md:text-9xl" />
          <p className="text-lg md:text-xl">{album.apoio}</p>
        </div>
        <p className="mt-4 font-mao text-xl text-rubi/70">{touch ? 'toque numa foto pra ver de pertinho' : 'arraste as fotos, ou clique pra ver de pertinho'}</p>
        <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-4 md:gap-10">
          {album.fotos.map((f, i) => (
            <Polaroide key={f.src} foto={f} i={i} prog={scrollYProgress} abrir={() => setAberta(i)} touch={touch} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {aberta !== null && (
          <motion.div
            className="fixed inset-0 z-[85] flex items-center justify-center bg-noite/90 p-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAberta(null)}
            role="dialog"
            aria-modal="true"
            aria-label={album.fotos[aberta].legenda}
          >
            <motion.figure
              key={aberta}
              initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
              className="max-h-full bg-white p-3 pb-14 shadow-2xl md:p-4 md:pb-16"
              onClick={(e) => e.stopPropagation()}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 80) setAberta((a) => ((a ?? 0) + (info.offset.x < 0 ? 1 : -1) + album.fotos.length) % album.fotos.length);
              }}
            >
              <img src={album.fotos[aberta].src} alt={album.fotos[aberta].legenda} className="max-h-[70svh] w-auto object-contain" draggable={false} />
              <figcaption className="mt-3 text-center font-mao text-3xl text-vinho">{album.fotos[aberta].legenda}</figcaption>
            </motion.figure>
            <button onClick={() => setAberta(null)} className="absolute top-5 right-5 rounded-full bg-white/10 px-4 py-2 text-creme hover:bg-white/20">
              Fechar ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Citação: letras que se pintam com a rolagem + onda de voz           */
/* ------------------------------------------------------------------ */
export function Citacao() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.4'] });
  const preench = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const texto = citacao.join(' ');
  return (
    <section ref={ref} className="relative overflow-hidden bg-vinho px-6 py-32 md:py-48">
      <div aria-hidden className="absolute inset-x-0 top-1/2 flex h-40 -translate-y-1/2 items-center justify-center gap-1 opacity-30 md:gap-2">
        {Array.from({ length: 48 }).map((_, i) => (
          <motion.span
            key={i}
            className="w-1 rounded-full bg-rosa md:w-1.5"
            animate={{ height: [8, 20 + ((i * 17) % 90), 8] }}
            transition={{ duration: 1.2 + (i % 5) * 0.2, repeat: Infinity, delay: i * 0.04, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <blockquote className="relative mx-auto max-w-6xl text-center">
        <span aria-hidden className="block font-display text-8xl leading-none text-rosa md:text-9xl">“</span>
        <p className="relative font-display text-5xl leading-[0.95] font-extrabold uppercase md:text-8xl">
          <span className="text-creme/15">{texto}</span>
          <motion.span
            aria-hidden
            style={{ clipPath: useTransform(preench, (v) => `inset(0 ${100 - parseFloat(v)}% 0 0)`) }}
            className="texto-brilho absolute inset-0"
          >
            {texto}
          </motion.span>
        </p>
      </blockquote>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Carta: envelope com selo de cera que abre                          */
/* ------------------------------------------------------------------ */
export function Carta() {
  const [aberta, setAberta] = useState(false);
  const [leitura, setLeitura] = useState(false);

  const abrir = (e: React.MouseEvent) => {
    chuvaDeCoracoes(e.clientX, e.clientY, 50);
    setAberta(true);
    setTimeout(() => setLeitura(true), 900);
  };
  const fechar = () => {
    setLeitura(false);
    setTimeout(() => setAberta(false), 400);
  };

  useEffect(() => {
    if (!leitura) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && fechar();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leitura]);

  return (
    <section className="granulado relative overflow-hidden bg-noite py-28 text-center text-creme md:py-40">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,#d01f3c55,transparent_60%)]" />
      <div className="relative mx-auto max-w-5xl px-6">
        <Capitulo className="justify-center text-rosa">{carta.capitulo}</Capitulo>
        <TituloMascara linhas={carta.titulo} className="text-5xl md:text-8xl" />

        {/* envelope */}
        <motion.div
          className="relative mx-auto mt-16 aspect-[3/2] w-full max-w-md [perspective:1200px]"
          initial={{ y: 60, opacity: 0, rotate: -6 }}
          whileInView={{ y: 0, opacity: 1, rotate: -3 }}
          viewport={{ once: true }}
          animate={aberta ? { y: 40 } : { y: [0, -12, 0] }}
          transition={aberta ? { duration: 0.6 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="absolute inset-0 rounded-md bg-gradient-to-br from-[#f7eedd] to-creme-escuro shadow-[0_30px_80px_rgba(0,0,0,.5)]" />
          {/* papel que sobe */}
          <motion.div
            className="absolute inset-x-6 top-4 bottom-4 rounded-sm bg-white p-5 text-left font-mao text-xl text-vinho shadow"
            animate={aberta ? { y: '-55%' } : { y: 0 }}
            transition={{ delay: 0.35, duration: 0.7, ease: [0.3, 0.8, 0.3, 1] }}
          >
            Liz, eu te amo muito...
          </motion.div>
          {/* abas laterais e de baixo */}
          <div className="absolute inset-0 overflow-hidden rounded-md">
            <div className="absolute bottom-0 left-0 h-full w-1/2 bg-[#ecdcc2] [clip-path:polygon(0_0,100%_55%,0_100%)]" />
            <div className="absolute right-0 bottom-0 h-full w-1/2 bg-[#ecdcc2] [clip-path:polygon(100%_0,0_55%,100%_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-[#f3e6cf] [clip-path:polygon(0_100%,50%_15%,100%_100%)]" />
          </div>
          {/* aba de cima */}
          <motion.div
            className="absolute inset-x-0 top-0 h-3/5 origin-top bg-[#e8d5b5] [clip-path:polygon(0_0,100%_0,50%_100%)] [backface-visibility:hidden]"
            animate={aberta ? { rotateX: 180, zIndex: 0 } : { rotateX: 0, zIndex: 10 }}
            transition={{ duration: 0.6 }}
          />
          {/* selo */}
          <AnimatePresence>
            {!aberta && (
              <motion.button
                exit={{ scale: 0, rotate: 90, opacity: 0 }}
                whileHover={{ scale: 1.12, rotate: -8 }}
                whileTap={{ scale: 0.9 }}
                onClick={abrir}
                className="absolute top-[52%] left-1/2 z-20 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-rubi text-3xl text-creme shadow-[0_0_0_6px_#a5112c,0_10px_30px_rgba(0,0,0,.5)]"
                aria-label={carta.botao}
              >
                <span className="animate-pulsar">♥</span>
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {!aberta && (
          <motion.button
            onClick={abrir}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-12 rounded-full border border-rosa/60 px-8 py-4 font-display text-lg tracking-widest text-creme uppercase hover:bg-rosa hover:text-vinho"
          >
            {carta.botao} ♥
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {leitura && (
          <motion.div
            className="fixed inset-0 z-[85] overflow-y-auto bg-noite/85 px-4 py-10 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={fechar}
            role="dialog"
            aria-modal="true"
            aria-label="Sua carta"
            data-lenis-prevent
          >
            <motion.article
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 120, rotate: -4, scale: 0.85 }}
              animate={{ y: 0, rotate: -1, scale: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 90, damping: 16 }}
              className="relative mx-auto max-w-2xl bg-[#fffaf2] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_39px,#9fb7d633_39px,#9fb7d633_40px)] px-7 py-12 text-left text-vinho shadow-[0_40px_100px_rgba(0,0,0,.6)] md:px-14"
            >
              <div aria-hidden className="absolute inset-y-0 left-5 w-px bg-rubi/40 md:left-9" />
              {carta.texto.split('\n').map((par, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.5, duration: 0.8 }}
                  className="mb-6 font-mao text-[1.65rem] leading-[40px] md:text-3xl md:leading-[40px]"
                >
                  {par}
                </motion.p>
              ))}
              <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.6, type: 'spring' }} className="text-right text-5xl text-rubi">
                ♥
              </motion.p>
              <button onClick={fechar} className="mt-8 rounded-full bg-vinho px-6 py-3 text-sm tracking-widest text-creme uppercase hover:bg-rubi">
                {carta.fechar}
              </button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Músicas: vinil que gira + visualizador ao vivo                      */
/* ------------------------------------------------------------------ */
function Visualizador({ ativo }: { ativo: boolean }) {
  const { analisador } = useAudio();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    const dados = new Uint8Array(analisador ? analisador.frequencyBinCount : 64);
    let raf = 0;
    let t = 0;
    const loop = () => {
      t += 0.05;
      const w = (c.width = c.clientWidth * 2);
      const h = (c.height = c.clientHeight * 2);
      if (analisador && ativo) analisador.getByteFrequencyData(dados);
      const n = 48;
      const bw = w / n;
      for (let i = 0; i < n; i++) {
        const v = analisador && ativo ? dados[Math.floor((i / n) * dados.length * 0.8)] / 255 : ativo ? 0.3 + Math.sin(t + i * 0.4) * 0.2 : 0.06;
        const bh = Math.max(4, v * h * 0.95);
        const grad = g.createLinearGradient(0, h, 0, h - bh);
        grad.addColorStop(0, '#d01f3c');
        grad.addColorStop(1, '#e9c27d');
        g.fillStyle = grad;
        g.beginPath();
        g.roundRect(i * bw + bw * 0.2, h - bh, bw * 0.6, bh, bw * 0.3);
        g.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [analisador, ativo]);
  return <canvas ref={ref} aria-hidden className="h-20 w-full md:h-28" />;
}

type Onda = { id: number; cor: string; x: number; y: number };

// Estilhaços de cor saindo do centro do disco
function explodirCores(alvo: HTMLElement, x: number, y: number, cores: string[]) {
  const n = 46;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    const tam = 8 + Math.random() * 26;
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 120 + Math.random() * 380;
    const cor = cores[i % cores.length];
    const forma = i % 4 === 0 ? 'clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);' : i % 4 === 1 ? '' : 'border-radius:999px;';
    s.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${tam}px;height:${tam * (i % 4 === 0 ? 1.6 : 1)}px;background:${cor};${forma}pointer-events:none;z-index:20;box-shadow:0 0 18px ${cor};`;
    if (i % 4 === 1) {
      s.textContent = '♥';
      s.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${tam + 8}px;line-height:1;color:${cor};pointer-events:none;z-index:20;text-shadow:0 0 16px ${cor};`;
    }
    alvo.appendChild(s);
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1) rotate(${(Math.random() - 0.5) * 540}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist * 1.15}px), calc(-50% + ${Math.sin(ang) * dist * 1.15 + 120}px)) scale(.6)`, opacity: 0 },
      ],
      { duration: 2200 + Math.random() * 1000, easing: 'cubic-bezier(.25,.7,.35,1)' },
    ).onfinish = () => s.remove();
  }
}

export function Musicas() {
  const { atual, tocando, alternar, progresso } = useAudio();
  const faixaAtual = typeof atual === 'number' ? atual : null;
  const girando = faixaAtual !== null && tocando;

  const secao = useRef<HTMLElement>(null);
  const disco = useRef<HTMLDivElement>(null);
  // A última faixa escolhida define a cor, mesmo depois que ela termina
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const [base, setBase] = useState(temasMusica.padrao.fundo);
  const [ondas, setOndas] = useState<Onda[]>([]);
  const [pulso, setPulso] = useState(0);
  const tema = escolhida !== null ? temasMusica[musicas.faixas[escolhida].tema] : temasMusica.padrao;

  const escolher = (i: number) => {
    const mudou = !(faixaAtual === i && tocando);
    alternar(i);
    if (!mudou || !secao.current || !disco.current) return;
    const novo = temasMusica[musicas.faixas[i].tema];
    const rs = secao.current.getBoundingClientRect();
    const rd = disco.current.getBoundingClientRect();
    const x = rd.left + rd.width / 2 - rs.left;
    const y = rd.top + rd.height / 2 - rs.top;
    setEscolhida(i);
    setPulso((p) => p + 1);
    setOndas((o) => [...o.slice(-2), { id: Date.now(), cor: novo.fundo, x, y }]);
    explodirCores(secao.current, x, y, novo.confete);
  };

  const vars = { '--texto': tema.texto, '--destaque': tema.destaque, backgroundColor: base } as React.CSSProperties;

  return (
    <section ref={secao} style={vars} className="relative isolate overflow-hidden py-28 text-[var(--texto)] transition-colors duration-700 md:py-40">
      {/* ondas de cor que se abrem a partir do disco */}
      {ondas.map((o) => (
        <motion.div
          key={o.id}
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ backgroundColor: o.cor }}
          initial={{ clipPath: `circle(0px at ${o.x}px ${o.y}px)` }}
          animate={{ clipPath: `circle(150vmax at ${o.x}px ${o.y}px)` }}
          transition={{ duration: 1.6, ease: [0.55, 0, 0.3, 1] }}
          onAnimationComplete={() => {
            setBase(o.cor);
            setOndas((lista) => lista.filter((x) => x.id >= o.id));
          }}
        />
      ))}
      {/* anel de choque */}
      {ondas.slice(-1).map((o) => (
        <motion.div
          key={`anel-${o.id}`}
          aria-hidden
          className="pointer-events-none absolute -z-10 size-40 rounded-full border-4"
          style={{ left: o.x - 80, top: o.y - 80, borderColor: tema.destaque }}
          initial={{ scale: 0.4, opacity: 1 }}
          animate={{ scale: 9, opacity: 0 }}
          transition={{ duration: 1.3, ease: 'easeOut' }}
        />
      ))}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_20%,#ffffff22,transparent_50%),radial-gradient(circle_at_10%_90%,#2a0d1255,transparent_60%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 md:grid-cols-2 md:px-10">
        <div>
          <Capitulo className="text-[var(--destaque)] transition-colors duration-700">{musicas.capitulo}</Capitulo>
          <TituloMascara linhas={musicas.titulo} className="text-5xl md:text-6xl lg:text-7xl" />
          <ul className="mt-10 divide-y divide-current/20 border-y border-current/20">
            {musicas.faixas.map((f, i) => {
              const ativa = faixaAtual === i;
              return (
                <li key={f.nome}>
                  <button onClick={() => escolher(i)} className="group flex w-full items-center gap-5 py-5 text-left transition-colors hover:text-[var(--destaque)]" aria-pressed={ativa && tocando}>
                    <span
                      className={`grid size-12 shrink-0 place-items-center rounded-full border transition ${ativa ? 'border-[var(--destaque)] bg-[var(--destaque)] text-[var(--fundo-btn)]' : 'border-current/40 group-hover:border-[var(--destaque)]'}`}
                      style={ativa ? ({ '--fundo-btn': base } as React.CSSProperties) : undefined}
                    >
                      {ativa && tocando ? '❚❚' : '▶'}
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-3xl font-extrabold uppercase md:text-4xl">{f.nome}</span>
                      <span className="font-mao text-xl opacity-75">{f.sub}</span>
                    </span>
                    {ativa && (
                      <span className="hidden h-1 w-20 overflow-hidden rounded bg-current/20 sm:block">
                        <span className="block h-full bg-[var(--destaque)]" style={{ width: `${progresso * 100}%` }} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* disco de vinil */}
        <div className="relative mx-auto w-full max-w-md">
          <motion.div key={pulso} ref={disco} initial={pulso ? { scale: 0.85 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 9 }}>
            <motion.div
              animate={{ rotate: girando ? 360 : 0 }}
              transition={girando ? { duration: 4, repeat: Infinity, ease: 'linear' } : { duration: 0.8 }}
              className="relative aspect-square rounded-full bg-[repeating-radial-gradient(circle,#111_0,#111_2px,#1d1d1d_3px,#111_4px)] shadow-[0_30px_80px_rgba(0,0,0,.6)]"
            >
              <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_45deg,transparent,#ffffff22,transparent_30%,transparent_50%,#ffffff18,transparent_80%)]" />
              <div
                className="absolute inset-[32%] grid place-items-center rounded-full text-center text-creme shadow-inner transition-[background] duration-700"
                style={{ background: escolhida !== null ? `linear-gradient(135deg, ${tema.destaque}, ${tema.fundo})` : 'linear-gradient(135deg,#f0a6b2,#d01f3c)' }}
              >
                <div>
                  <p className="text-3xl">♥</p>
                  <p className="font-display text-sm font-bold tracking-widest uppercase">{faixaAtual !== null ? musicas.faixas[faixaAtual].nome : 'L + D'}</p>
                </div>
              </div>
              <div className="absolute inset-[48.5%] rounded-full bg-noite" />
            </motion.div>
          </motion.div>
          {/* braço da agulha */}
          <motion.div
            aria-hidden
            animate={{ rotate: girando ? 24 : 0 }}
            transition={{ type: 'spring', stiffness: 60 }}
            className="absolute -top-4 -right-2 h-1/2 w-3 origin-top rounded-full bg-gradient-to-b from-creme-escuro to-[#999] shadow-lg md:-right-6"
          >
            <span className="absolute -bottom-2 -left-1 h-6 w-5 rounded-sm bg-[#bbb]" />
          </motion.div>
          <div className="mt-8">
            <Visualizador ativo={tocando} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Futuro: cartões que se empilham enquanto se rola                    */
/* ------------------------------------------------------------------ */
function CartaoFuturo({ item, i, total, prog }: { item: (typeof futuro.itens)[number]; i: number; total: number; prog: MotionValue<number> }) {
  const alvo = 1 - (total - i) * 0.05;
  const scale = useTransform(prog, [i / total, 1], [1, alvo]);
  const cores = ['bg-creme text-vinho', 'bg-rosa text-vinho', 'bg-ouro text-vinho'];
  return (
    <div className="sticky top-0 flex h-[100svh] items-center justify-center px-5">
      <motion.div
        style={{ scale, top: `calc(-5vh + ${i * 28}px)` }}
        className={`relative flex w-full max-w-4xl origin-top flex-col items-center gap-6 overflow-hidden rounded-[2.5rem] p-10 text-center shadow-[0_-20px_60px_rgba(0,0,0,.25)] md:flex-row md:gap-12 md:p-16 md:text-left ${cores[i % cores.length]}`}
      >
        <motion.span
          className="text-8xl md:text-[9rem]"
          initial={{ scale: 0, rotate: -40 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 120, damping: 10 }}
        >
          {item.icone}
        </motion.span>
        <div>
          <h3 className="font-display text-5xl leading-none font-extrabold uppercase md:text-7xl">{item.titulo}</h3>
          <p className="mt-4 font-mao text-3xl md:text-4xl">{item.texto}</p>
        </div>
        <span aria-hidden className="absolute -right-6 -bottom-10 font-display text-[12rem] leading-none text-vinho/10">♥</span>
      </motion.div>
    </div>
  );
}

export function Futuro() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section className="relative bg-vinho text-creme">
      <div className="mx-auto max-w-7xl px-6 pt-28 md:px-10 md:pt-40">
        <Capitulo className="text-rosa">{futuro.capitulo}</Capitulo>
        <TituloMascara linhas={[futuro.titulo]} className="text-6xl md:text-9xl" />
      </div>
      <div ref={ref} className="relative">
        {futuro.itens.map((it, i) => (
          <CartaoFuturo key={it.titulo} item={it} i={i} total={futuro.itens.length} prog={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Céu: estrelas, estrelas cadentes e a surpresa revelada num círculo  */
/* ------------------------------------------------------------------ */
function CeuEstrelado() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext('2d')!;
    let w = 0;
    let h = 0;
    const estrelas: { x: number; y: number; r: number; f: number; z: number }[] = [];
    const cadentes: { x: number; y: number; vx: number; vy: number; vida: number }[] = [];
    const resize = () => {
      w = c.width = c.clientWidth;
      h = c.height = c.clientHeight;
      estrelas.length = 0;
      const n = Math.floor((w * h) / 2500);
      for (let i = 0; i < n; i++) estrelas.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + 0.2, f: Math.random() * 6, z: Math.random() });
    };
    resize();
    window.addEventListener('resize', resize);
    let raf = 0;
    let t = 0;
    const loop = () => {
      t += 0.016;
      g.clearRect(0, 0, w, h);
      const sy = window.scrollY * 0.05;
      for (const s of estrelas) {
        g.globalAlpha = 0.3 + Math.abs(Math.sin(t * (0.5 + s.z) + s.f)) * 0.7;
        g.fillStyle = s.z > 0.85 ? '#f0a6b2' : '#fff';
        g.beginPath();
        g.arc(s.x, (s.y - sy * s.z + h * 10) % h, s.r * (0.6 + s.z), 0, Math.PI * 2);
        g.fill();
      }
      if (Math.random() < 0.012) cadentes.push({ x: Math.random() * w, y: Math.random() * h * 0.4, vx: 6 + Math.random() * 6, vy: 2 + Math.random() * 3, vida: 1 });
      for (let i = cadentes.length - 1; i >= 0; i--) {
        const s = cadentes[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vida -= 0.015;
        const grad = g.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
        grad.addColorStop(0, `rgba(255,255,255,${s.vida})`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.globalAlpha = 1;
        g.strokeStyle = grad;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(s.x, s.y);
        g.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
        g.stroke();
        if (s.vida <= 0) cadentes.splice(i, 1);
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}

export function Ceu() {
  const [revelada, setRevelada] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const lua = useTransform(scrollYProgress, [0, 1], [200, -200]);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden bg-[linear-gradient(to_bottom,#1c070b,#0d0a1f_60%,#0a0815)] py-28 text-center text-creme md:py-40">
      <CeuEstrelado />
      <motion.div aria-hidden style={{ y: lua }} className="absolute top-24 right-[10%] size-24 rounded-full bg-[#fff6e5] shadow-[0_0_80px_20px_#e9c27d55] md:size-36">
        <span className="absolute top-4 left-6 size-5 rounded-full bg-black/5" />
        <span className="absolute right-6 bottom-6 size-8 rounded-full bg-black/5" />
      </motion.div>

      <div className="relative mx-auto max-w-4xl px-6">
        <p className="font-mao text-3xl text-rosa">{ceu.apoio}</p>
        <TituloMascara linhas={ceu.titulo} className="mt-4 text-6xl md:text-9xl" />
        <p className="mx-auto mt-6 max-w-xl text-lg text-creme/80 md:text-2xl">{ceu.texto}</p>

        <div className="relative mx-auto mt-14 grid aspect-square w-full max-w-md place-items-center">
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-3xl border border-creme/20 bg-[#5a262c] shadow-[0_0_80px_#e9c27d33]"
            initial={false}
            animate={revelada ? { clipPath: 'circle(75% at 50% 50%)', opacity: 1 } : { clipPath: 'circle(0% at 50% 50%)', opacity: 0 }}
            transition={{ duration: 1.6, ease: [0.6, 0, 0.2, 1] }}
          >
            <img src={ceu.imagem} alt="O céu da nossa data" className="size-full object-contain" loading="lazy" />
          </motion.div>
          {revelada && (
            <motion.div aria-hidden className="absolute inset-[-10%] rounded-[3rem] border border-ouro/50" initial={{ scale: 0.6, opacity: 1 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 1.8 }} />
          )}
          {!revelada && (
            <motion.button
              onClick={(e) => {
                chuvaDeCoracoes(e.clientX, e.clientY, 60);
                setRevelada(true);
              }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="relative z-10 rounded-full bg-gradient-to-r from-rosa via-ouro to-rosa bg-[length:200%_100%] px-8 py-5 font-display text-lg font-bold tracking-widest text-vinho uppercase shadow-[0_0_50px_#e9c27d80] animate-brilho"
            >
              {ceu.botao} ✦
            </motion.button>
          )}
        </div>

        <AnimatePresence>
          {revelada && (
            <motion.p initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 1.2, duration: 1 }} className="texto-brilho mt-12 font-mao text-5xl md:text-7xl">
              {ceu.final}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Rodapé com chuva de corações                                        */
/* ------------------------------------------------------------------ */
export function Rodape() {
  return (
    <footer className="relative overflow-hidden bg-noite px-6 py-24 text-center text-creme">
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute top-0 text-rubi/60"
          style={{ left: `${(i * 41) % 100}%`, fontSize: 12 + (i % 5) * 8 }}
          animate={{ y: [-40, 420], rotate: [0, 180], opacity: [0, 1, 0] }}
          transition={{ duration: 5 + (i % 4), repeat: Infinity, delay: i * 0.4, ease: 'linear' }}
        >
          ♥
        </motion.span>
      ))}
      <motion.p
        initial={{ scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: 'spring' }}
        className="relative font-display text-[22vw] leading-none font-extrabold text-rubi/90 md:text-[14vw]"
      >
        L <span className="inline-block animate-pulsar text-rosa">♥</span> D
      </motion.p>
      <p className="relative mt-6 font-mao text-3xl text-rosa">{rodape.frase}</p>
      <p className="relative mt-2 text-sm tracking-[0.3em] text-creme/50 uppercase">{rodape.assinatura}</p>
    </footer>
  );
}
