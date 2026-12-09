"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 244, 196, 1)");
    grad.addColorStop(0.28, "rgba(246, 192, 74, 0.85)");
    grad.addColorStop(0.65, "rgba(217, 107, 39, 0.28)");
    grad.addColorStop(1, "rgba(217, 107, 39, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function FloatingEmbers({ count = 110 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const texture = useMemo(() => createGlowTexture(), []);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r1 = ((i * 0.61803398875) % 1) - 0.5;
      const r2 = ((i * 0.38196601125) % 1) - 0.5;
      const r3 = ((i * 0.7548776662) % 1) - 0.5;
      pos[i * 3] = r1 * 14;
      pos[i * 3 + 1] = r2 * 8;
      pos[i * 3 + 2] = r3 * 6;
      spd[i] = 0.25 + ((i * 0.293) % 0.6);
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const attr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += delta * speeds[i];
      arr[i * 3] += Math.sin(t * 0.8 + i) * delta * 0.08;
      if (arr[i * 3 + 1] > 4.2) {
        arr[i * 3 + 1] = -4.2;
      }
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = state.pointer.x * 0.08;
    pointsRef.current.rotation.x = -state.pointer.y * 0.04;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.22}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.9}
        sizeAttenuation
      />
    </points>
  );
}

function SanctumAura() {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (lightRef.current) {
      lightRef.current.intensity = 2.6 + Math.sin(t * 3.1) * 0.35;
    }
  });

  return (
    <pointLight
      ref={lightRef}
      position={[0, -0.5, 2]}
      color="#ffb946"
      distance={12}
      intensity={2.6}
    />
  );
}

export function HeroTemple3D() {
  const [canRender3D, setCanRender3D] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);

    if (!reducedMotion && !mobile) {
      const onMove = (e: MouseEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 14;
        const ny = (e.clientY / window.innerHeight - 0.5) * 10;
        setParallax({ x: -nx, y: -ny });
      };
      window.addEventListener("mousemove", onMove, { passive: true });
      return () => window.removeEventListener("mousemove", onMove);
    }
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      setCanRender3D(false);
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setCanRender3D(Boolean(gl));
    } catch {
      setCanRender3D(false);
    }
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#190407]">
      {/* Cinematic Temple Architectural Photography-Style Layer with Subtle Depth Parallax */}
      <div
        className="absolute inset-[-3%] w-[106%] h-[106%] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.03)`,
        }}
      >
        <img
          src="/visuals/hero-temple.jpg"
          alt="Traditional Kerala and South Indian Ayyappa Temple Entrance with glowing brass Nilavilakku lamps"
          className="w-full h-full object-cover object-center brightness-[0.82] contrast-[1.06]"
        />
      </div>

      {/* Warm Sanctuary Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(230,175,65,0.22) 0%, rgba(74,14,23,0.42) 48%, rgba(20,3,6,0.92) 100%)",
        }}
      />

      {/* Interactive 3D Three.js Golden Embers & Volumetric Flicker */}
      {canRender3D && (
        <div className="absolute inset-0 pointer-events-none">
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.6]}
            camera={{ position: [0, 0, 6], fov: 50 }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          >
            <SanctumAura />
            <FloatingEmbers count={isMobile ? 45 : 110} />
          </Canvas>
        </div>
      )}
    </div>
  );
}
