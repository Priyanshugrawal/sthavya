'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Shared procedural 3D meshes built purely with Three.js primitives.
 * Zero external .glb/.gltf dependencies for 100% offline stage reliability.
 */

export function ProceduralSedan({
  color = '#1E32B8',
  position = [0, 0, 0],
  rotationY = 0,
  wireframe = false,
  opacity = 1,
}: {
  color?: string;
  position?: [number, number, number];
  rotationY?: number;
  wireframe?: boolean;
  opacity?: number;
}) {
  const isTransparent = opacity < 1 || wireframe;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Lower body chassis */}
      <mesh position={[0, 0.38, 0]} castShadow={!wireframe} receiveShadow>
        <boxGeometry args={[1.46, 0.42, 3.15]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          metalness={0.35}
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Cabin greenhouse */}
      <mesh position={[0, 0.77, -0.15]} castShadow={!wireframe}>
        <boxGeometry args={[1.28, 0.4, 1.65]} />
        <meshStandardMaterial
          color={color}
          roughness={0.3}
          metalness={0.35}
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Windshield & windows */}
      {!wireframe && (
        <mesh position={[0, 0.78, -0.15]}>
          <boxGeometry args={[1.3, 0.28, 1.48]} />
          <meshStandardMaterial
            color="#0F172A"
            roughness={0.1}
            metalness={0.8}
            transparent={isTransparent}
            opacity={isTransparent ? opacity * 0.65 : 1}
          />
        </mesh>
      )}
      {/* Headlights */}
      {!wireframe && (
        <>
          <mesh position={[-0.48, 0.42, 1.58]}>
            <boxGeometry args={[0.28, 0.12, 0.04]} />
            <meshStandardMaterial color="#FEF9C3" emissive="#FDE047" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0.48, 0.42, 1.58]}>
            <boxGeometry args={[0.28, 0.12, 0.04]} />
            <meshStandardMaterial color="#FEF9C3" emissive="#FDE047" emissiveIntensity={0.6} />
          </mesh>
          {/* Taillights */}
          <mesh position={[-0.48, 0.42, -1.58]}>
            <boxGeometry args={[0.28, 0.12, 0.04]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.48, 0.42, -1.58]}>
            <boxGeometry args={[0.28, 0.12, 0.04]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.45} />
          </mesh>
        </>
      )}
      {/* 4 Wheels */}
      {[
        [-0.72, 0.22, 0.98],
        [0.72, 0.22, 0.98],
        [-0.72, 0.22, -0.98],
        [0.72, 0.22, -0.98],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow={!wireframe}>
            <cylinderGeometry args={[0.23, 0.23, 0.2, 16]} />
            <meshStandardMaterial
              color="#111827"
              roughness={0.85}
              wireframe={wireframe}
              transparent={isTransparent}
              opacity={opacity}
            />
          </mesh>
          {!wireframe && (
            <mesh>
              <cylinderGeometry args={[0.11, 0.11, 0.22, 10]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function ProceduralScooter({
  color = '#0F172A',
  position = [0, 0, 0],
  rotationY = 0,
  wireframe = false,
  opacity = 1,
}: {
  color?: string;
  position?: [number, number, number];
  rotationY?: number;
  wireframe?: boolean;
  opacity?: number;
}) {
  const isTransparent = opacity < 1 || wireframe;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Footboard */}
      <mesh position={[0, 0.22, 0.04]} castShadow={!wireframe}>
        <boxGeometry args={[0.4, 0.1, 0.95]} />
        <meshStandardMaterial
          color="#334155"
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Rear body */}
      <mesh position={[0, 0.48, -0.32]} castShadow={!wireframe}>
        <boxGeometry args={[0.44, 0.36, 0.72]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.69, -0.26]} castShadow={!wireframe}>
        <boxGeometry args={[0.36, 0.1, 0.62]} />
        <meshStandardMaterial
          color="#111827"
          roughness={0.85}
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Front apron */}
      <mesh position={[0, 0.56, 0.44]} rotation={[-0.22, 0, 0]} castShadow={!wireframe}>
        <boxGeometry args={[0.38, 0.64, 0.22]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Handlebar */}
      <mesh position={[0, 0.92, 0.34]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.66, 10]} />
        <meshStandardMaterial
          color="#1E293B"
          wireframe={wireframe}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {/* Headlight */}
      {!wireframe && (
        <mesh position={[0, 0.88, 0.46]}>
          <boxGeometry args={[0.18, 0.11, 0.08]} />
          <meshStandardMaterial color="#FEF9C3" emissive="#FDE047" emissiveIntensity={0.5} />
        </mesh>
      )}
      {/* 2 Wheels */}
      {[
        [0, 0.18, 0.54],
        [0, 0.18, -0.46],
      ].map((pos, idx) => (
        <mesh
          key={idx}
          position={pos as [number, number, number]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow={!wireframe}
        >
          <cylinderGeometry args={[0.18, 0.18, 0.14, 14]} />
          <meshStandardMaterial
            color="#0F172A"
            roughness={0.85}
            wireframe={wireframe}
            transparent={isTransparent}
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Generates an offscreen canvas texture containing the crisp QR pattern + STHAVYA logo mark.
 * Uses SRGBColorSpace and safely handles logo image loading with fallback.
 */
function useStandeeTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const drawCard = (logoImg?: HTMLImageElement) => {
      // Crisp white backing
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 256, 384);

      // Top cobalt stripe
      ctx.fillStyle = '#1E32B8';
      ctx.fillRect(0, 0, 256, 18);

      // Border frame
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 250, 378);

      // Logo mark
      if (logoImg) {
        ctx.drawImage(logoImg, 44, 34, 48, 48);
      } else {
        ctx.fillStyle = '#1E32B8';
        ctx.beginPath();
        ctx.arc(68, 58, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wordmark
      ctx.fillStyle = '#0B0F19';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('STHAVYA', 100, 68);

      // Verified badge pill
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(36, 98, 184, 30);
      ctx.fillStyle = '#059669';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VERIFIED PARKING', 128, 118);

      // Stylized QR matrix
      ctx.fillStyle = '#0B0F19';
      const startX = 56;
      const startY = 148;
      const cell = 12;
      const size = 12;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const isCorner =
            (r < 3 && c < 3) ||
            (r < 3 && c >= size - 3) ||
            (r >= size - 3 && c < 3);
          const hash = (r * 31 + c * 17 + r * c * 7) % 5;
          if (isCorner || hash === 0 || hash === 2) {
            ctx.fillRect(startX + c * cell, startY + r * cell, cell - 1, cell - 1);
          }
        }
      }
      // Corner finder holes
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(startX + 12, startY + 12, 11, 11);
      ctx.fillRect(startX + (size - 2) * cell, startY + 12, 11, 11);
      ctx.fillRect(startX + 12, startY + (size - 2) * cell, 11, 11);

      // Bottom CTA
      ctx.fillStyle = '#1E32B8';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText('SCAN TO CHECK-IN', 128, 330);
      ctx.fillStyle = '#64748B';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText('QR • OTP GATE ACCESS', 128, 354);
      ctx.textAlign = 'left';
    };

    drawCard();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawCard(img);
      tex.needsUpdate = true;
    };
    img.src = '/assets/Sthavya_Logo.png';

    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

export function GateQrStandee({
  position = [0, 0, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  const standeeTex = useStandeeTexture();

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.1, 0.36]} />
        <meshStandardMaterial color="#0B0F19" roughness={0.6} />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 10]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Signboard frame */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.68, 1.0, 0.06]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
      {/* Branded QR + Logo decal front */}
      {standeeTex && (
        <mesh position={[0, 1.15, 0.032]}>
          <planeGeometry args={[0.62, 0.94]} />
          <meshBasicMaterial map={standeeTex} />
        </mesh>
      )}
      {standeeTex && (
        <mesh position={[0, 1.15, -0.032]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.62, 0.94]} />
          <meshBasicMaterial map={standeeTex} />
        </mesh>
      )}
    </group>
  );
}

export function CctvCameraMesh({
  position = [0, 2.5, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Mount bracket */}
      <mesh>
        <boxGeometry args={[0.12, 0.12, 0.24]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Camera housing */}
      <mesh position={[0, -0.06, 0.2]} rotation={[0.38, 0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.095, 0.34, 12]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
      </mesh>
      {/* Recording LED */}
      <mesh position={[0.05, -0.11, 0.32]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

export function FloatingPinMarker({
  position = [0, 2.4, 0],
}: {
  position?: [number, number, number];
}) {
  const ref = useRef<THREE.Group>(null);

  const badgeTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const draw = (logoImg?: HTMLImageElement) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(64, 64, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E32B8';
      ctx.lineWidth = 8;
      ctx.stroke();

      if (logoImg) {
        ctx.drawImage(logoImg, 24, 24, 80, 80);
      } else {
        ctx.fillStyle = '#1E32B8';
        ctx.font = 'bold 64px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', 64, 68);
      }
    };

    draw();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      draw(img);
      tex.needsUpdate = true;
    };
    img.src = '/assets/Sthavya_Logo.png';
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      badgeTex?.dispose();
    };
  }, [badgeTex]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2.4) * 0.18;
    ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.25;
  });

  return (
    <group ref={ref} position={position}>
      {/* Pin pointer cone */}
      <mesh position={[0, -0.42, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.28, 0.56, 16]} />
        <meshStandardMaterial color="#1E32B8" roughness={0.25} />
      </mesh>
      {/* Pin head cylinder */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.18, 24]} />
        <meshStandardMaterial color="#1E32B8" roughness={0.25} />
      </mesh>
      {/* Branded face front & back */}
      {badgeTex && (
        <>
          <mesh position={[0, 0, 0.095]}>
            <circleGeometry args={[0.38, 24]} />
            <meshBasicMaterial map={badgeTex} />
          </mesh>
          <mesh position={[0, 0, -0.095]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[0.38, 24]} />
            <meshBasicMaterial map={badgeTex} />
          </mesh>
        </>
      )}
    </group>
  );
}
