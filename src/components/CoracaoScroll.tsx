import { motion, useInView, useScroll, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { Suspense, lazy, useRef } from 'react';
import { coracao } from '../content';
import { FASES } from '../three/fases';
import { useMobile } from '../lib/hooks';

const HeartScene = lazy(() => import('../three/HeartScene'));

// Texto que entra e sai numa faixa da rolagem, com desfoque e letras subindo
function Bloco({
  prog,
  faixa,
  lado,
  titulo,
  texto,
}: {
  prog: MotionValue<number>;
  faixa: readonly [number, number];
  lado: 'esq' | 'dir' | 'centro';
  titulo: string;
  texto: string;
}) {
  const [a, b] = faixa;
  const m = (b - a) * 0.25;
  // o bloco do centro aparece e fica até o fim da cena
  const fica = lado === 'centro';
  const opacity = useTransform(prog, [a, a + m, b - m, b], fica ? [0, 1, 1, 1] : [0, 1, 1, 0]);
  const blur = useTransform(prog, [a, a + m, b - m, b], fica ? ['blur(16px)', 'blur(0px)', 'blur(0px)', 'blur(0px)'] : ['blur(16px)', 'blur(0px)', 'blur(0px)', 'blur(16px)']);
  const x = useTransform(prog, [a, a + m, b - m, b], lado === 'esq' ? [-80, 0, 0, -40] : lado === 'dir' ? [80, 0, 0, 40] : [0, 0, 0, 0]);
  const y = useTransform(prog, [a, a + m, b], lado === 'centro' ? [60, 0, 0] : [30, 0, -30]);
  const scale = useTransform(prog, [a, a + m], lado === 'centro' ? [0.7, 1] : [1, 1]);

  const pos =
    lado === 'esq'
      ? 'items-end md:items-center justify-start text-left'
      : lado === 'dir'
        ? 'items-end md:items-center justify-end text-right'
        : 'items-center justify-center text-center';

  return (
    <motion.div style={{ opacity, filter: blur }} className={`pointer-events-none absolute inset-0 flex px-6 pb-[14svh] md:px-[7vw] md:pb-0 ${pos}`}>
      <motion.div style={{ x, y, scale }} className={`[text-shadow:0_4px_30px_rgba(28,7,11,.9)] ${lado === 'centro' ? 'max-w-3xl rounded-full bg-[radial-gradient(closest-side,#1c070bcc,transparent)] px-10 py-12' : 'max-w-[85%] md:max-w-[38%]'}`}>
        <h2 className={`font-display font-extrabold leading-[0.9] text-creme uppercase ${lado === 'centro' ? 'texto-brilho text-6xl md:text-9xl' : 'text-5xl md:text-7xl'}`}>
          {titulo}
        </h2>
        <p className={`mt-4 text-creme/85 ${lado === 'centro' ? 'font-mao text-4xl text-rosa md:text-6xl' : 'text-lg md:text-2xl'}`}>{texto}</p>
      </motion.div>
    </motion.div>
  );
}

export function CoracaoScroll() {
  const ref = useRef<HTMLElement>(null);
  const mobile = useMobile();
  const visivel = useInView(ref, { margin: '200px 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const dica = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  const flash = useTransform(scrollYProgress, [FASES.explode[0], FASES.explode[0] + 0.02, FASES.explode[0] + 0.08], [0, 0.85, 0]);
  const barra = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section id="coracao" ref={ref} className="relative h-[650svh] bg-[#1c070b]" aria-label="Um coração que gira, anda e explode em cristais">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {visivel && (
            <Suspense fallback={<div className="grid h-full place-items-center text-7xl text-rubi animate-pulsar">♥</div>}>
              <HeartScene progress={scrollYProgress} active={visivel} mobile={mobile} />
            </Suspense>
          )}
        </div>

        <Bloco prog={scrollYProgress} faixa={FASES.textoEsq} lado="esq" {...coracao.esquerda} />
        <Bloco prog={scrollYProgress} faixa={FASES.textoDir} lado="dir" {...coracao.direita} />
        <Bloco prog={scrollYProgress} faixa={[0.86, 1]} lado="centro" {...coracao.final} />

        {/* clarão branco na hora da explosão */}
        <motion.div aria-hidden style={{ opacity: flash }} className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#fff_0%,#ffd1dc_30%,transparent_70%)]" />

        <motion.p style={{ opacity: dica }} className="absolute inset-x-0 bottom-10 text-center text-xs tracking-[0.3em] text-creme/60 uppercase">
          Role devagar <span className="inline-block animate-bounce">↓</span>
        </motion.p>

        {/* trilho lateral mostrando o andamento da cena */}
        <div aria-hidden className="absolute top-1/2 right-3 h-40 w-px -translate-y-1/2 bg-creme/15 md:right-6">
          <motion.div style={{ height: barra }} className="w-px bg-gradient-to-b from-rosa to-ouro" />
        </div>
      </div>
    </section>
  );
}
