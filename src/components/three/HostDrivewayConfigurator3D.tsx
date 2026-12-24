'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ThreeCanvasGuard } from './ThreeCanvasGuard';
import {
  CctvCameraMesh,
  GateQrStandee,
  ProceduralScooter,
  ProceduralSedan,
} from './ProceduralVehicles';

interface HostDrivewayConfigurator3DProps {
  lengthM: number;
  widthM: number;
  carCapacity: number;
  bikeCapacity: number;
  hasCovered: boolean;
  hasCctv: boolean;
  hasGateQr: boolean;
  isOvercrowded: boolean;
}

function ConfiguratorScene({
  lengthM,
  widthM,
  carCapacity,
  bikeCapacity,
  hasCovered,
  hasCctv,
  hasGateQr,
  isOvercrowded,
}: HostDrivewayConfigurator3DProps) {
  const padW = Math.max(5, Math.min(20, lengthM));
  const padD = Math.max(3.5, Math.min(12, widthM));

  const carW = 2.0;
  const bikeW = 0.9;
  const startX = -padW / 2 + 1.15;

  return (
    <>
      <color attach="background" args={['#F1F5F9']} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[8, 12, 8]} intensity={1.15} castShadow />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={6}
        maxDistance={24}
        maxPolarAngle={Math.PI / 2.2}
      />

      {/* Concrete driveway pad */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[padW, 0.2, padD]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 1.0, -padD / 2 - 0.14]} castShadow>
        <boxGeometry args={[padW + 0.3, 2.0, 0.25]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
      </mesh>

      {/* Cars */}
      {Array.from({ length: carCapacity }).map((_, i) => {
        const col = i % Math.max(1, Math.floor(padW / 2.35));
        const row = Math.floor(i / Math.max(1, Math.floor(padW / 2.35)));
        const x = startX + col * 2.25;
        const z = -padD * 0.12 + row * 3.2;
        return (
          <group key={`car-${i}`} position={[x, 0.02, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[carW, Math.min(3.3, padD * 0.7)]} />
              <meshStandardMaterial
                color={isOvercrowded ? '#F59E0B' : '#10B981'}
                transparent
                opacity={0.42}
              />
            </mesh>
            <ProceduralSedan
              color={isOvercrowded ? '#D97706' : '#1E32B8'}
              position={[0, 0.02, 0]}
            />
          </group>
        );
      })}

      {/* Bikes */}
      {Array.from({ length: bikeCapacity }).map((_, i) => {
        const x = padW / 2 - 0.65 - (i % 3) * 1.05;
        const z = padD * 0.18 - Math.floor(i / 3) * 1.65;
        return (
          <group key={`bike-${i}`} position={[x, 0.02, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[bikeW, 1.45]} />
              <meshStandardMaterial
                color={isOvercrowded ? '#F59E0B' : '#10B981'}
                transparent
                opacity={0.42}
              />
            </mesh>
            <ProceduralScooter color="#0B0F19" position={[0, 0.02, 0]} />
          </group>
        );
      })}

      {/* Covered Roof */}
      {hasCovered && (
        <mesh position={[0, 2.45, 0]} castShadow>
          <boxGeometry args={[padW + 0.3, 0.12, padD + 0.2]} />
          <meshStandardMaterial color="#1E32B8" transparent opacity={0.16} />
        </mesh>
      )}

      {/* CCTV */}
      {hasCctv && (
        <CctvCameraMesh position={[-padW / 2 + 0.6, 1.85, -padD / 2 + 0.05]} rotationY={0.4} />
      )}

      {/* Gate QR Standee */}
      {hasGateQr && (
        <GateQrStandee position={[padW / 2 + 0.1, 0, padD / 2 - 0.1]} rotationY={-0.4} />
      )}
    </>
  );
}

export default function HostDrivewayConfigurator3D(props: HostDrivewayConfigurator3DProps) {
  return (
    <ThreeCanvasGuard
      fallbackTitle={`Live Preview: ${props.lengthM}m × ${props.widthM}m`}
      className="h-56 w-full"
    >
      <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [9.5, 7.6, 10.5], fov: 38 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <ConfiguratorScene {...props} />
        </Canvas>
        <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-sthavya-ink shadow-sm">
          {props.lengthM}m × {props.widthM}m ({Math.round(props.lengthM * props.widthM)} sq.m)
        </div>
        {props.isOvercrowded && (
          <div className="pointer-events-none absolute bottom-2.5 inset-x-2.5 rounded-xl bg-amber-500/95 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm text-center">
            Tight fit detected — consider reducing bays or increasing dimensions
          </div>
        )}
      </div>
    </ThreeCanvasGuard>
  );
}
