import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { musicas } from '../content';

// Uma faixa por vez. "fundo" é a trilha de fundo; 0, 1, 2 são as faixas da seção de músicas.
type Id = 'fundo' | number;

type AudioCtx = {
  atual: Id | null;
  tocando: boolean;
  progresso: number;
  tocar: (id: Id) => void;
  pausar: () => void;
  alternar: (id: Id) => void;
  analisador: AnalyserNode | null;
};

const Ctx = createContext<AudioCtx | null>(null);

const srcDe = (id: Id) => (id === 'fundo' ? musicas.fundo : musicas.faixas[id].src);

export function AudioProvider({ children }: { children: ReactNode }) {
  const el = useRef<HTMLAudioElement | null>(null);
  const [atual, setAtual] = useState<Id | null>(null);
  const [tocando, setTocando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [analisador, setAnalisador] = useState<AnalyserNode | null>(null);

  useEffect(() => {
    const a = new Audio();
    a.preload = 'none';
    a.crossOrigin = 'anonymous';
    el.current = a;
    const onPlay = () => setTocando(true);
    const onPause = () => setTocando(false);
    const onTime = () => setProgresso(a.duration ? a.currentTime / a.duration : 0);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('timeupdate', onTime);
    return () => {
      a.pause();
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('timeupdate', onTime);
    };
  }, []);

  // O analisador (para o visualizador) só pode ser criado depois de um toque do usuário
  const garantirAnalisador = useCallback(() => {
    if (analisador || !el.current) return;
    try {
      const ac = new AudioContext();
      const src = ac.createMediaElementSource(el.current);
      const an = ac.createAnalyser();
      an.fftSize = 128;
      an.smoothingTimeConstant = 0.8;
      src.connect(an);
      an.connect(ac.destination);
      setAnalisador(an);
    } catch {
      /* sem visualizador, a música toca normalmente */
    }
  }, [analisador]);

  const tocar = useCallback(
    (id: Id) => {
      const a = el.current;
      if (!a) return;
      garantirAnalisador();
      if (atual !== id) {
        a.src = srcDe(id);
        a.loop = id === 'fundo';
        setAtual(id);
        setProgresso(0);
      }
      a.play().catch(() => setTocando(false));
      analisador?.context.state === 'suspended' && (analisador.context as AudioContext).resume();
    },
    [atual, analisador, garantirAnalisador],
  );

  const pausar = useCallback(() => el.current?.pause(), []);
  const alternar = useCallback(
    (id: Id) => (atual === id && tocando ? pausar() : tocar(id)),
    [atual, tocando, pausar, tocar],
  );

  // Quando uma faixa termina, volta para a trilha de fundo
  useEffect(() => {
    const a = el.current;
    if (!a) return;
    const onEnd = () => {
      if (atual !== 'fundo') tocar('fundo');
    };
    a.addEventListener('ended', onEnd);
    return () => a.removeEventListener('ended', onEnd);
  }, [atual, tocar]);

  const value = useMemo(
    () => ({ atual, tocando, progresso, tocar, pausar, alternar, analisador }),
    [atual, tocando, progresso, tocar, pausar, alternar, analisador],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAudio() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAudio fora do AudioProvider');
  return c;
}
