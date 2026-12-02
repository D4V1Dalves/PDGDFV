import { AnimatePresence, motion, useInView } from 'motion/react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { presente } from '../content';

/*
 * Contagem regressiva até 00:00 de 25/12 (horário de Brasília).
 * Antes disso: dias, horas, minutos e segundos. Nos últimos 10 segundos: um número gigante.
 * Ao zerar: explosão de confete e a mensagem de onde o presente está.
 *
 * Para testar no computador (só em `npm run dev`): abra http://localhost:5180/?teste-presente
 * e a contagem termina 15 segundos depois.
 */

const decodificar = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

function confete(x: number, y: number, n = 90) {
  const cores = ['#ff3b5c', '#f0a6b2', '#e9c27d', '#fff1f3', '#ffd1dc'];
  const formas = ['♥', '✦', '🎁', '♥', '★'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = formas[i % formas.length];
    const ang = Math.random() * Math.PI * 2;
    const dist = 150 + Math.random() * 520;
    s.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:90;pointer-events:none;font-size:${14 + Math.random() * 30}px;color:${cores[i % cores.length]};text-shadow:0 0 14px #ff5c7a`;
    document.body.appendChild(s);
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.2) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist * 1.1}px), calc(-50% + ${Math.sin(ang) * dist + 260}px)) scale(.7)`, opacity: 0 },
      ],
      { duration: 2200 + Math.random() * 1200, easing: 'cubic-bezier(.15,.8,.3,1)' },
    ).onfinish = () => s.remove();
  }
}

function useAlvo() {
  return useMemo(() => {
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('teste-presente')) {
      return Date.now() + 15_000;
    }
    return presente.data.getTime();
  }, []);
}

function useAgora(alvo: number) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (agora >= alvo) return;
    // perto do fim atualiza mais vezes, para o segundo virar na hora certa
    const id = setTimeout(() => setAgora(Date.now()), alvo - agora < 15_000 ? 100 : 500);
    return () => clearTimeout(id);
  }, [agora, alvo]);
  return agora;
}

function Bloco({ valor, rotulo }: { valor: number; rotulo: string }) {
  const txt = String(valor).padStart(2, '0');
  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-1">
        {[...txt].map((d, i) => (
          <div key={i} className="relative h-[1.15em] w-[0.66em] overflow-hidden rounded-xl bg-white/10 font-display text-6xl font-extrabold shadow-inner backdrop-blur sm:text-7xl md:text-8xl">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={d}
                initial={{ y: '-100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="absolute inset-0 grid place-items-center"
              >
                {d}
              </motion.span>
            </AnimatePresence>
            <div className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs tracking-[0.3em] text-creme/70 uppercase">{rotulo}</p>
    </div>
  );
}

export function Presente() {
  const alvo = useAlvo();
  const agora = useAgora(alvo);
  const resta = Math.max(0, alvo - agora);
  const fase = resta <= 0 ? 'revelado' : resta <= 10_000 ? 'final' : 'esperando';

  const secao = useRef<HTMLElement>(null);
  const centro = useRef<HTMLDivElement>(null);
  const visivel = useInView(secao, { amount: 0.4 });
  const [comemorou, setComemorou] = useState(false);
  const mensagem = useMemo(() => decodificar(presente.mensagemCodificada), []);

  // Confete quando a revelação acontece (ou quando ela aparece na tela, se já passou do Natal)
  useEffect(() => {
    if (fase !== 'revelado' || comemorou || !visivel) return;
    setComemorou(true);
    const r = centro.current?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : innerWidth / 2;
    const y = r ? r.top + r.height / 2 : innerHeight / 2;
    confete(x, y);
    setTimeout(() => confete(x, y, 50), 500);
    navigator.vibrate?.([80, 60, 160]);
  }, [fase, comemorou, visivel]);

  const dias = Math.floor(resta / 864e5);
  const horas = Math.floor((resta % 864e5) / 36e5);
  const min = Math.floor((resta % 36e5) / 6e4);
  const seg = Math.floor((resta % 6e4) / 1e3);
  const segFinal = Math.ceil(resta / 1000);

  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <section ref={secao} className="granulado relative flex min-h-[100svh] items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#5a2028,#1c070b_70%)] py-24 text-center text-creme">
      <motion.div
        aria-hidden
        className="absolute top-1/2 left-1/2 size-[160vmax] -translate-x-1/2 -translate-y-1/2 bg-[repeating-conic-gradient(from_0deg,#ffffff08_0deg_8deg,transparent_8deg_20deg)]"
        animate={{ rotate: 360 }}
        transition={{ duration: fase === 'final' ? 8 : 60, repeat: Infinity, ease: 'linear' }}
      />

      <div className="relative mx-auto w-full max-w-5xl px-5">
        <AnimatePresence mode="wait">
          {fase === 'esperando' && (
            <motion.div key="esperando" exit={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}>
              <p className="font-mao text-3xl text-rosa">{presente.apoio}</p>
              <h2 className="mt-4 font-display text-5xl leading-[0.9] font-extrabold uppercase md:text-8xl">
                {presente.titulo.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </h2>
              <motion.div className="my-8 text-8xl md:text-9xl" animate={{ rotate: [0, -10, 10, -6, 6, 0], y: [0, -10, 0] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}>
                🎁
              </motion.div>
              <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
                <Bloco valor={dias} rotulo="dias" />
                <Bloco valor={horas} rotulo="horas" />
                <Bloco valor={min} rotulo="minutos" />
                <Bloco valor={seg} rotulo="segundos" />
              </div>
              <p className="mx-auto mt-10 max-w-xl text-lg text-creme/80 md:text-xl">{presente.texto}</p>
            </motion.div>
          )}

          {fase === 'final' && (
            <motion.div key="final" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 2, filter: 'blur(20px)' }} transition={{ duration: 0.5 }}>
              <div className="relative mx-auto grid size-72 place-items-center md:size-96">
                <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                  <circle cx="50" cy="50" r={R} fill="none" stroke="#ffffff1a" strokeWidth="2" />
                  <circle cx="50" cy="50" r={R} fill="none" stroke={segFinal <= 3 ? '#ff3b5c' : '#e9c27d'} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - resta / 10_000)} />
                </svg>
                <motion.span
                  key={`onda-${segFinal}`}
                  aria-hidden
                  className={`absolute inset-6 rounded-full border-2 ${segFinal <= 3 ? 'border-rubi' : 'border-ouro/60'}`}
                  initial={{ scale: 0.6, opacity: 1 }}
                  animate={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 1 }}
                />
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={segFinal}
                    initial={{ scale: 2.4, opacity: 0, filter: 'blur(14px)' }}
                    animate={{ scale: 1, opacity: 1, filter: 'blur(0px)', x: segFinal <= 3 ? [0, -6, 6, -4, 4, 0] : 0 }}
                    exit={{ scale: 0.4, opacity: 0, filter: 'blur(8px)' }}
                    transition={{ duration: 0.45 }}
                    className={`font-display text-[9rem] leading-none font-extrabold tabular-nums md:text-[13rem] ${segFinal <= 3 ? 'text-rubi drop-shadow-[0_0_40px_#ff3b5c]' : 'texto-brilho'}`}
                    aria-live="assertive"
                  >
                    {segFinal}
                  </motion.span>
                </AnimatePresence>
              </div>
              <p className="mt-8 font-mao text-3xl text-rosa md:text-4xl">{presente.final}</p>
            </motion.div>
          )}

          {fase === 'revelado' && (
            <motion.div key="revelado" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div ref={centro} className="mx-auto w-fit">
                <motion.div className="text-8xl md:text-9xl" initial={{ scale: 0, rotate: -180 }} animate={visivel || comemorou ? { scale: [0, 1.4, 1], rotate: 0 } : {}} transition={{ duration: 0.9 }}>
                  🎁
                </motion.div>
              </div>
              <p className="mt-6 font-mao text-3xl text-rosa md:text-4xl">{presente.final}</p>
              <h2 className="mt-4 font-mao text-6xl leading-tight md:text-8xl" aria-label={mensagem}>
                {mensagem.split(' ').map((palavra, w, todas) => {
                  const antes = todas.slice(0, w).join(' ').length + (w ? 1 : 0);
                  return (
                    // cada palavra fica inteira na mesma linha
                    <Fragment key={w}>
                    <span aria-hidden className="inline-block whitespace-nowrap">
                      {[...palavra].map((c, i) => (
                        <motion.span
                          key={i}
                          className="inline-block"
                          initial={{ opacity: 0, y: 40, rotate: -20, scale: 0.4 }}
                          animate={visivel || comemorou ? { opacity: 1, y: 0, rotate: 0, scale: 1 } : {}}
                          transition={{ delay: 0.8 + (antes + i) * 0.06, type: 'spring', stiffness: 200, damping: 12 }}
                        >
                          {c}
                        </motion.span>
                      ))}
                    </span>
                    {w < todas.length - 1 && ' '}
                    </Fragment>
                  );
                })}
              </h2>
              <motion.p className="mt-8 text-6xl" animate={{ y: [0, -14, 0] }} transition={{ duration: 1.2, repeat: Infinity }} aria-hidden>
                ♥
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
