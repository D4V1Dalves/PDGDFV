import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import { Abertura, BotaoMusica } from './components/Abertura';
import { CoracaoScroll } from './components/CoracaoScroll';
import { CoracoesCursor, Particulas, ProgressoRolagem } from './components/Efeitos';
import { FaixaCorrida, Hero } from './components/Hero';
import { Presente } from './components/Presente';
import { Contador, Devocional, Historia, Reparo } from './components/Secoes';
import { Album, Carta, Ceu, Citacao, Futuro, Musicas, Rodape } from './components/Secoes2';
import { AudioProvider } from './lib/audio';
import { useReducedMotion } from './lib/hooks';

export default function App() {
  const [entrou, setEntrou] = useState(false);
  const reduzido = useReducedMotion();

  // Rolagem suave (desligada para quem prefere menos movimento)
  useEffect(() => {
    if (reduzido) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const ancoras = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      lenis.scrollTo(a.getAttribute('href')!, { duration: 1.6 });
    };
    document.addEventListener('click', ancoras);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('click', ancoras);
      lenis.destroy();
    };
  }, [reduzido]);

  return (
    <AudioProvider>
      <Abertura onEntrar={() => setEntrou(true)} />
      <ProgressoRolagem />
      <Particulas />
      <CoracoesCursor />
      <BotaoMusica />
      <main className="overflow-x-clip">
        <Hero entrou={entrou} />
        <FaixaCorrida />
        <CoracaoScroll />
        <Historia />
        <Reparo />
        <Devocional />
        <Contador />
        <Album />
        <Citacao />
        <Carta />
        <Musicas />
        <Futuro />
        <Ceu />
        <Presente />
      </main>
      <Rodape />
    </AudioProvider>
  );
}
