import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import type { MotionValue } from 'motion/react';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FASES, buildHeart, easeOutCubic, lerp, sampleInsideHeart, smooth } from './heart';

type Props = {
  progress: MotionValue<number>;
  active: boolean;
  mobile: boolean;
};

const CORES_CRISTAL = ['#ff3b5c', '#f0a6b2', '#e9c27d', '#fff1f3', '#c4143a', '#ffb3c7'];

function Cena({ progress, mobile }: Omit<Props, 'active'>) {
  const heart = useMemo(buildHeart, []);
  const group = useRef<THREE.Group>(null!);
  const heartMesh = useRef<THREE.Mesh>(null!);
  const glow = useRef<THREE.Mesh>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const crystals = useRef<THREE.InstancedMesh>(null!);
  const smoothed = useRef(0);
  const { viewport, camera } = useThree();
  const glowMap = useGlowTexture();

  const count = mobile ? 220 : 480;

  const shards = useMemo(() => {
    const starts = sampleInsideHeart(count, heart);
    return starts.map((start, i) => {
      const dir = start.clone().setZ(start.z * 2.2).normalize();
      dir.x += (Math.random() - 0.5) * 0.7;
      dir.y += (Math.random() - 0.5) * 0.7 + 0.15;
      dir.z += (Math.random() - 0.5) * 1.2;
      dir.normalize();
      return {
        start,
        dir,
        dist: (2.5 + Math.random() * 6.5) * (mobile ? 0.45 : 1),
        size: 0.035 + Math.random() * 0.08,
        stretch: 1.3 + Math.random() * 1.4,
        spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(14),
        phase: Math.random() * Math.PI * 2,
        color: new THREE.Color(CORES_CRISTAL[i % CORES_CRISTAL.length]),
      };
    });
  }, [count, heart, mobile]);

  const tmp = useMemo(() => new THREE.Object3D(), []);
  const colored = useRef(false);

  useFrame((state, delta) => {
    const target = progress.get();
    smoothed.current = THREE.MathUtils.damp(smoothed.current, target, 6, delta);
    const p = smoothed.current;
    const t = state.clock.elapsedTime;

    // Quanto o coração anda para os lados, de acordo com a largura visível
    const lado = viewport.width * (mobile ? 0.2 : 0.24);
    const escalaBase = Math.min(1.05, viewport.width / (mobile ? 3.7 : 5.2), viewport.height / 3.6);

    const entra = smooth(FASES.entra[0], FASES.entra[1], p);
    const dir = smooth(FASES.direita[0], FASES.direita[1], p);
    const esq = smooth(FASES.esquerda[0], FASES.esquerda[1], p);
    const cen = smooth(FASES.centro[0], FASES.centro[1], p);
    const exp = smooth(FASES.explode[0], FASES.explode[1], p);
    const quebra = smooth(FASES.explode[0], FASES.explode[0] + 0.035, p);

    let x = lerp(0, lado, dir);
    x = lerp(x, -lado, esq);
    x = lerp(x, 0, cen);
    // No celular o coração sobe quando vai pros lados, deixando espaço pro texto embaixo
    const y = mobile ? (Math.abs(x) / lado) * viewport.height * 0.17 : 0;

    const batida = 1 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 12) * 0.06 + cen * (1 - quebra) * Math.pow(Math.max(0, Math.sin(t * 6)), 8) * 0.12;
    const escala = escalaBase * lerp(0.35, 1, easeOutCubic(entra)) * lerp(1, 1.25, cen) * batida * (1 - quebra);

    group.current.position.set(x, y + Math.sin(t * 0.9) * 0.06, 0);
    heartMesh.current.scale.setScalar(Math.max(0.0001, escala));
    // Gira acompanhando a rolagem (três voltas e meia no percurso) + balanço leve
    heartMesh.current.rotation.set(Math.sin(t * 0.7) * 0.12 + 0.1, p * Math.PI * 7 + Math.sin(t * 0.5) * 0.15, Math.sin(t * 0.6) * 0.05);
    heartMesh.current.visible = quebra < 1;

    const glowMat = glow.current.material as THREE.MeshBasicMaterial;
    glow.current.scale.setScalar(escalaBase * (2.4 + cen * 1.2) * (1 + quebra * 0.6));
    glowMat.opacity = (0.35 + cen * 0.3) * (1 - smooth(FASES.explode[0], FASES.explode[0] + 0.08, p));

    // Onda de choque da explosão
    const onda = smooth(FASES.explode[0], FASES.explode[0] + 0.12, p);
    const ringMat = ring.current.material as THREE.MeshBasicMaterial;
    ring.current.scale.setScalar(0.2 + onda * viewport.width * 0.9);
    ringMat.opacity = onda > 0 && onda < 1 ? (1 - onda) * 0.9 : 0;

    // Leve tremida de câmera no momento em que quebra
    const tremor = quebra > 0 && quebra < 1 ? (1 - quebra) * 0.06 : 0;
    camera.position.x = (Math.random() - 0.5) * tremor;
    camera.position.y = (Math.random() - 0.5) * tremor;

    // Cristais
    const mesh = crystals.current;
    mesh.visible = p > FASES.explode[0] - 0.002;
    if (!colored.current) {
      shards.forEach((s, i) => mesh.setColorAt(i, s.color));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      colored.current = true;
    }
    if (mesh.visible) {
      const e = easeOutCubic(exp);
      const escalaCoracao = escalaBase * 1.25;
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        const flutua = Math.sin(t * 1.3 + s.phase) * 0.08 * e;
        tmp.position.set(
          x + s.start.x * escalaCoracao + s.dir.x * s.dist * e,
          y + s.start.y * escalaCoracao + s.dir.y * s.dist * e + flutua - e * e * 0.6,
          Math.min(2.6, s.start.z * escalaCoracao + s.dir.z * s.dist * e * 0.5),
        );
        tmp.rotation.set(s.spin.x * e + t * 0.4, s.spin.y * e + t * 0.3, s.spin.z * e);
        const aparece = smooth(0, 0.04, exp);
        const sz = s.size * escalaBase * (0.6 + aparece * 0.6) * (1 + Math.sin(t * 3 + s.phase) * 0.08);
        tmp.scale.set(sz, sz * s.stretch, sz);
        tmp.updateMatrix();
        mesh.setMatrixAt(i, tmp.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <color attach="background" args={['#1c070b']} />
      <fog attach="fog" args={['#1c070b', 8, 22]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#ffe9ec" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#ff5c7a" />
      <pointLight position={[4, 2, -3]} intensity={25} color="#e9c27d" />

      <Environment resolution={mobile ? 256 : 512}>
        <Lightformer form="rect" intensity={4} color="#fff2f4" position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer form="circle" intensity={6} color="#ff7a93" position={[-5, 0, 2]} scale={3} />
        <Lightformer form="circle" intensity={4} color="#e9c27d" position={[5, 1, 1]} scale={2.5} />
        <Lightformer form="ring" intensity={3} color="#ffffff" position={[0, -3, 4]} scale={4} />
      </Environment>

      <group ref={group}>
        <mesh ref={glow} position={[0, 0, -1.2]}>
          <circleGeometry args={[1, 64]} />
          <meshBasicMaterial color="#ff2d55" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} map={glowMap} />
        </mesh>
        <mesh ref={heartMesh} geometry={heart.geometry} castShadow>
          <meshPhysicalMaterial
            color="#c8102e"
            emissive="#5a0010"
            emissiveIntensity={0.45}
            roughness={0.12}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.05}
            sheen={1}
            sheenColor="#ff8fa3"
            envMapIntensity={1.3}
          />
        </mesh>
      </group>

      <mesh ref={ring} position={[0, 0, -0.5]}>
        <ringGeometry args={[0.92, 1, 96]} />
        <meshBasicMaterial color="#ffd6de" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <instancedMesh ref={crystals} args={[undefined, undefined, count]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          flatShading
          roughness={0.04}
          metalness={0.25}
          clearcoat={1}
          iridescence={1}
          iridescenceIOR={1.6}
          envMapIntensity={2.4}
          emissive="#3a0010"
          emissiveIntensity={0.4}
        />
      </instancedMesh>

      <Sparkles count={mobile ? 60 : 140} scale={[viewport.width * 1.2, viewport.height * 1.2, 6]} size={mobile ? 2.5 : 3.5} speed={0.35} color="#ffc2cf" opacity={0.8} />
    </>
  );
}

let glowTex: THREE.Texture | null = null;
function useGlowTexture() {
  return useMemo(() => {
    if (glowTex) return glowTex;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,120,150,0.55)');
    grad.addColorStop(1, 'rgba(255,0,60,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
  }, []);
}

export default function HeartScene({ progress, active, mobile }: Props) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0, 6], fov: 40 }}
      gl={{ antialias: !mobile, powerPreference: 'high-performance' }}
    >
      <Cena progress={progress} mobile={mobile} />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={mobile ? 0.7 : 1.1} luminanceThreshold={0.55} luminanceSmoothing={0.3} />
        <Vignette eskil={false} offset={0.2} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
