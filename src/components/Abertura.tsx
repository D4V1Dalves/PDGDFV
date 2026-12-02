import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useAudio } from '../lib/audio';

/* Tela de entrada: o toque em "Entrar" libera o som (o navegador exige um toque) */
export function Abertura({ onEntrar }: { onEntrar: () => void }) {
  const [carregado, setCarregado] = useState(0);
  const [aberta, setAberta] = useState(true);
  const { tocar } = useAudio();

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    let v = 0;
    const id = setInterval(() => {
      v = Math.min(100, v + 3 + Math.random() * 9);
      setCarregado(Math.floor(v));
      if (v >= 100) clearInterval(id);
    }, 70);
    return () => clearInterval(id);
  }, []);

  const entrar = (comSom: boolean) => {
    if (comSom) tocar('fundo');
    setAberta(false);
    document.documentElement.style.overflow = '';
    onEntrar();
  };

  return (
    <AnimatePresence>
      {aberta && (
        <motion.div
          key="abertura"
          className="granulado fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-noite px-6 text-center"
          exit={{ clipPath: 'circle(0% at 50% 50%)' }}
          initial={{ clipPath: 'circle(150% at 50% 50%)' }}
          transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
        >
          {/* anéis pulsando atrás do coração */}
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              aria-hidden
              className="pointer-events-none absolute size-40 rounded-full border border-rosa/30"
              animate={{ scale: [1, 4.5], opacity: [0.6, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: i * 1.05, ease: 'easeOut' }}
            />
          ))}
          <motion.div
            className="animate-pulsar text-7xl text-rubi drop-shadow-[0_0_30px_#ff3b5c] md:text-8xl"
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 12 }}
          >
            ♥
          </motion.div>
          <motion.p
            className="mt-8 font-mao text-4xl text-rosa md:text-5xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Para a Liz
          </motion.p>
          <p className="mt-2 font-display text-sm tracking-[0.3em] text-creme/60">PDGDFV</p>

          <div className="mt-10 h-24">
            {carregado < 100 ? (
              <div className="w-56">
                <div className="h-px w-full bg-creme/15">
                  <div className="h-px bg-gradient-to-r from-rosa to-ouro transition-[width]" style={{ width: `${carregado}%` }} />
                </div>
                <p className="mt-3 font-display text-lg text-creme/70 tabular-nums">{carregado}%</p>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3">
                <button
                  onClick={() => entrar(true)}
                  className="group relative overflow-hidden rounded-full bg-rubi px-10 py-4 font-display text-xl tracking-wider text-creme shadow-[0_0_40px_#d01f3c80] transition-transform hover:scale-105 active:scale-95"
                >
                  <span className="relative z-10">Entrar com música ♫</span>
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                </button>
                <button onClick={() => entrar(false)} className="text-sm text-creme/50 underline-offset-4 hover:text-creme hover:underline">
                  Entrar sem som
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* Botão fixo da trilha de fundo, com barrinhas de equalizador */
export function BotaoMusica() {
  const { atual, tocando, alternar, tocar } = useAudio();
  const ligado = tocando;
  const clicar = () => (atual === null || atual === 'fundo' ? alternar('fundo') : tocando ? alternar(atual) : tocar(atual));
  return (
    <button
      onClick={clicar}
      aria-label={ligado ? 'Pausar música' : 'Tocar música'}
      className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-full border border-creme/25 bg-vinho/70 px-4 py-3 text-xs tracking-widest text-creme shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-rubi md:right-6 md:bottom-6"
    >
      <span className="flex h-4 items-end gap-[3px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-rosa"
            animate={ligado ? { height: ['30%', '100%', '45%', '80%', '30%'] } : { height: '30%' }}
            transition={{ duration: 0.9, repeat: ligado ? Infinity : 0, delay: i * 0.15 }}
          />
        ))}
      </span>
      <span className="hidden sm:inline">{ligado ? 'PAUSAR TRILHA' : 'OUVIR NOSSA TRILHA'}</span>
    </button>
  );
}
