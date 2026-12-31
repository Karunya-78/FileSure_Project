import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Generates evenly distributed points on a sphere using the Fibonacci lattice algorithm.
 */
function generateSpherePoints(count: number, radius: number): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    points.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius));
  }
  return points;
}

/**
 * Checks whether WebGL can be initialized safely in this browser.
 */
function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface GlobeSceneProps {
  reducedMotion: boolean;
  isCompact: boolean;
}

const GlobeScene: React.FC<GlobeSceneProps> = ({ reducedMotion, isCompact }) => {
  const globeGroupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const {
    nodePositions,
    edgePositions,
    ambientPositions,
    icosaWireGeo,
    innerWireGeo,
  } = useMemo(() => {
    const radius = 1.62;
    const nodeCount = isCompact ? 56 : 110;
    const pts = generateSpherePoints(nodeCount, radius * 1.015);

    const nodePos = new Float32Array(pts.length * 3);
    pts.forEach((p, idx) => {
      nodePos[idx * 3] = p.x;
      nodePos[idx * 3 + 1] = p.y;
      nodePos[idx * 3 + 2] = p.z;
    });

    // Connect nearby surface nodes to form an intelligent corporate network graph
    const lineCoords: number[] = [];
    const maxDistance = isCompact ? 0.92 : 0.72;
    for (let i = 0; i < pts.length; i++) {
      let connections = 0;
      for (let j = i + 1; j < pts.length; j++) {
        if (connections >= 3) break;
        const dist = pts[i].distanceTo(pts[j]);
        if (dist < maxDistance) {
          lineCoords.push(pts[i].x, pts[i].y, pts[i].z);
          lineCoords.push(pts[j].x, pts[j].y, pts[j].z);
          connections++;
        }
      }
    }

    // Floating ambient particles surrounding the globe
    const ambientCount = isCompact ? 80 : 180;
    const ambPos = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      const r = 2.05 + Math.random() * 1.65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      ambPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      ambPos[i * 3 + 1] = r * Math.cos(phi);
      ambPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }

    const outerGeo = new THREE.IcosahedronGeometry(radius, isCompact ? 1 : 2);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    outerGeo.dispose();

    const innerGeo = new THREE.IcosahedronGeometry(radius * 0.72, 1);
    const innerEdges = new THREE.EdgesGeometry(innerGeo);
    innerGeo.dispose();

    return {
      nodePositions: nodePos,
      edgePositions: new Float32Array(lineCoords),
      ambientPositions: ambPos,
      icosaWireGeo: outerEdges,
      innerWireGeo: innerEdges,
    };
  }, [isCompact]);

  // Clean up manually created geometries on unmount
  useEffect(() => {
    return () => {
      icosaWireGeo.dispose();
      innerWireGeo.dispose();
    };
  }, [icosaWireGeo, innerWireGeo]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const clampedDelta = Math.min(delta, 0.05);

    if (globeGroupRef.current) {
      globeGroupRef.current.rotation.y += clampedDelta * 0.14;
      // Smooth subtle pointer parallax
      const targetX = state.pointer.y * 0.22;
      const targetZ = -state.pointer.x * 0.1;
      globeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        globeGroupRef.current.rotation.x,
        targetX + 0.18,
        0.04
      );
      globeGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        globeGroupRef.current.rotation.z,
        targetZ,
        0.04
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += clampedDelta * 0.08;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= clampedDelta * 0.06;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= clampedDelta * 0.035;
      particlesRef.current.rotation.x += clampedDelta * 0.012;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#a8c7ff" />
      <pointLight position={[5, 4, 5]} intensity={1.8} color="#00D9FF" />
      <pointLight position={[-5, -3, -4]} intensity={1.2} color="#8765FF" />

      <group ref={globeGroupRef} rotation={[0.18, 0, 0]}>
        {/* Deep midnight translucent core */}
        <mesh>
          <sphereGeometry args={[1.56, 36, 36]} />
          <meshStandardMaterial
            color="#0B152D"
            emissive="#142958"
            emissiveIntensity={0.42}
            roughness={0.55}
            metalness={0.35}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Subtle inner structural wireframe */}
        <lineSegments geometry={innerWireGeo}>
          <lineBasicMaterial color="#8765FF" transparent opacity={0.22} />
        </lineSegments>

        {/* Outer geodesic wireframe shell */}
        <lineSegments geometry={icosaWireGeo}>
          <lineBasicMaterial color="#477BFF" transparent opacity={0.28} />
        </lineSegments>

        {/* Neural connecting edges between corporate data nodes */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[edgePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#00D9FF" transparent opacity={0.36} />
        </lineSegments>

        {/* Glowing surface data points */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[nodePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#00D9FF"
            size={isCompact ? 0.07 : 0.055}
            transparent
            opacity={0.95}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>

        {/* Core luminous beacon ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.63, 1.65, 96]} />
          <meshBasicMaterial
            color="#00D9FF"
            side={THREE.DoubleSide}
            transparent
            opacity={0.28}
          />
        </mesh>
      </group>

      {/* Orbital Ring A (Electric Blue) */}
      <mesh ref={ringARef} rotation={[1.18, 0.35, 0]}>
        <torusGeometry args={[2.16, 0.011, 16, 128]} />
        <meshBasicMaterial color="#477BFF" transparent opacity={0.55} />
      </mesh>

      {/* Orbital Ring B (Violet / Cyan Accent) */}
      <mesh ref={ringBRef} rotation={[-0.95, 0.62, 0.2]}>
        <torusGeometry args={[2.46, 0.008, 12, 128]} />
        <meshBasicMaterial color="#8765FF" transparent opacity={0.38} />
      </mesh>

      {/* Floating ambient particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[ambientPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#7FB0FF"
          size={0.032}
          transparent
          opacity={0.65}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
};

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const GlobeFallback: React.FC = () => (
  <div
    className="relative flex h-full w-full items-center justify-center"
    aria-hidden="true"
  >
    <div className="relative h-64 w-64 sm:h-72 sm:w-72 rounded-full border border-[#477BFF]/35 bg-[radial-gradient(circle_at_35%_30%,rgba(0,217,255,0.22),rgba(16,26,50,0.8)_55%,rgba(8,13,27,0.95))] shadow-[0_0_80px_rgba(71,123,255,0.25)]">
      <div className="absolute inset-6 rounded-full border border-[#00D9FF]/25 border-dashed animate-[spin_28s_linear_infinite]" />
      <div className="absolute -inset-6 rounded-full border border-[#8765FF]/25 rotate-[28deg]" />
      <div className="absolute -inset-12 rounded-full border border-[#477BFF]/20 -rotate-[22deg]" />
    </div>
  </div>
);

export const CorporateGlobe3D: React.FC = () => {
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', onMotionChange);

    const checkViewport = () => setIsCompact(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);

    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', checkViewport);
    };
  }, []);

  if (!webglReady) {
    return <GlobeFallback />;
  }

  return (
    <div className="relative h-full w-full" aria-hidden="true">
      {/* Subtle atmospheric glow behind the 3D sphere */}
      <div className="pointer-events-none absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(71,123,255,0.26)_0%,rgba(0,217,255,0.12)_35%,rgba(135,101,255,0.06)_55%,transparent_72%)] blur-2xl animate-pulse-glow" />

      <WebGLErrorBoundary fallback={<GlobeFallback />}>
        <Canvas
          camera={{ position: [0, 0, 5.4], fov: 44 }}
          dpr={isCompact ? [1, 1.25] : [1, 1.75]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          style={{ background: 'transparent' }}
        >
          <GlobeScene reducedMotion={reducedMotion} isCompact={isCompact} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};
