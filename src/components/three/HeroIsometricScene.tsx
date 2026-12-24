'use client';

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { ThreeCanvasGuard } from './ThreeCanvasGuard';
import {
  CctvCameraMesh,
  FloatingPinMarker,
  GateQrStandee,
  ProceduralScooter,
  ProceduralSedan,
} from './ProceduralVehicles';

interface HeroIsometricSceneProps {
  onExploreMap: () => void;
}

function Diorama({ onExploreMap }: HeroIsometricSceneProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={[0, -0.4, 0]}>
      {/* Base concrete plot slab (10m x 5m driveway proportions + house pad) */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[12.4, 0.3, 9.6]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.92} />
      </mesh>

      {/* Road apron in front */}
      <mesh position={[0, -0.13, 4.95]} receiveShadow>
        <boxGeometry args={[14.2, 0.24, 1.9]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      {/* Dashed road stripe */}
      {[-5, -2.5, 0, 2.5, 5].map((x) => (
        <mesh key={x} position={[x, -0.005, 5.05]}>
          <boxGeometry args={[1.3, 0.01, 0.14]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
      ))}

      {/* Concrete driveway pad */}
      <mesh position={[0.4, 0.01, 1.25]} receiveShadow>
        <boxGeometry args={[9.4, 0.06, 5.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
      </mesh>

      {/* Bay 1 (Occupied by Sedan) */}
      <mesh position={[-1.95, 0.045, 1.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.3, 3.8]} />
        <meshStandardMaterial color="#94A3B8" opacity={0.45} transparent />
      </mesh>
      <ProceduralSedan color="#1E32B8" position={[-1.95, 0.04, 1.1]} rotationY={0} />

      {/* Bay 2 (Vacant Glowing Emerald Bay — interactive!) */}
      <group
        position={[0.75, 0.045, 1.1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onExploreMap();
        }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.35, 3.9]} />
          <meshStandardMaterial
            color={hovered ? '#059669' : '#10B981'}
            emissive="#10B981"
            emissiveIntensity={hovered ? 0.55 : 0.25}
            transparent
            opacity={hovered ? 0.65 : 0.42}
          />
        </mesh>
        {/* Painted bay borders */}
        <mesh position={[-1.18, 0.005, 0]}>
          <boxGeometry args={[0.08, 0.01, 3.9]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[1.18, 0.005, 0]}>
          <boxGeometry args={[0.08, 0.01, 3.9]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.005, -1.94]}>
          <boxGeometry args={[2.44, 0.01, 0.08]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

        {/* Interactive Floating HTML badge */}
        <Html position={[0, 1.45, 0.35]} center distanceFactor={14}>
          <button
            type="button"
            onClick={onExploreMap}
            className={`whitespace-nowrap rounded-full border-2 border-white px-3 py-1.5 text-[11px] font-extrabold shadow-float transition-all ${
              hovered
                ? 'bg-sthavya-blue text-white scale-105'
                : 'bg-emerald-600 text-white'
            }`}
          >
            ₹20/hr • Available Now • Tap to Explore
          </button>
        </Html>
      </group>

      {/* Floating 3D STHAVYA Pinpoint above vacant bay */}
      <FloatingPinMarker position={[0.75, 2.75, 1.1]} />

      {/* Bay 3 (Bike zone with parked scooter) */}
      <mesh position={[3.35, 0.045, 1.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.65, 2.7]} />
        <meshStandardMaterial color="#94A3B8" opacity={0.45} transparent />
      </mesh>
      <ProceduralScooter color="#0B0F19" position={[3.35, 0.04, 1.05]} rotationY={0.1} />

      {/* Modern Indian Residential House Facade behind driveway */}
      <group position={[0, 0, -2.55]}>
        {/* Main ground floor block */}
        <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.8, 3.3, 2.7]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
        </mesh>
        {/* Warm wooden accent band */}
        <mesh position={[-2.2, 2.1, 1.36]} castShadow>
          <boxGeometry args={[3.4, 2.2, 0.14]} />
          <meshStandardMaterial color="#B45309" roughness={0.6} />
        </mesh>
        {/* Upper floor volume */}
        <mesh position={[-1.4, 4.15, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 2.1, 2.3]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
        </mesh>
        {/* Cobalt accent parapet stripe */}
        <mesh position={[-1.4, 5.26, -0.25]} castShadow>
          <boxGeometry args={[6.95, 0.22, 2.45]} />
          <meshStandardMaterial color="#1E32B8" roughness={0.45} />
        </mesh>
        {/* Large modern glass windows */}
        <mesh position={[2.7, 1.8, 1.37]}>
          <boxGeometry args={[2.1, 1.25, 0.08]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.15} />
        </mesh>
        <mesh position={[0.4, 4.2, 0.92]}>
          <boxGeometry args={[2.0, 1.1, 0.08]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.15} />
        </mesh>
        {/* Shaded carport canopy roof over the bays */}
        <mesh position={[0.25, 2.85, 2.95]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.16, 3.7]} />
          <meshStandardMaterial color="#1E32B8" transparent opacity={0.18} roughness={0.2} />
        </mesh>
        <mesh position={[0.25, 2.88, 2.95]}>
          <boxGeometry args={[8.55, 0.12, 3.85]} />
          <meshStandardMaterial color="#0B0F19" wireframe transparent opacity={0.18} />
        </mesh>
        {/* Carport support pillars */}
        {[-3.8, 4.3].map((x) => (
          <mesh key={x} position={[x, 1.4, 4.65]} castShadow>
            <boxGeometry args={[0.18, 2.8, 0.18]} />
            <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}

        {/* CCTV camera mounted on house pillar */}
        <CctvCameraMesh position={[-3.65, 2.45, 1.45]} rotationY={0.45} />
      </group>

      {/* Compound side walls */}
      <mesh position={[-5.9, 0.75, 0.6]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 1.5, 6.9]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.85} />
      </mesh>
      <mesh position={[5.9, 0.75, 0.6]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 1.5, 6.9]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.85} />
      </mesh>

      {/* Front compound wall + open sliding gate */}
      <mesh position={[-4.2, 0.7, 3.9]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 1.4, 0.28]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.85} />
      </mesh>
      <mesh position={[4.75, 0.7, 3.9]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 1.4, 0.28]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.85} />
      </mesh>
      {/* Open sliding dark gate panel */}
      <mesh position={[-3.3, 0.72, 3.68]} castShadow>
        <boxGeometry args={[2.6, 1.32, 0.08]} />
        <meshStandardMaterial color="#0B0F19" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Gate QR Standee with STHAVYA Logo */}
      <GateQrStandee position={[4.15, 0.04, 4.4]} rotationY={-0.35} />

      {/* Decorative garden trees */}
      {[
        [-5.15, 0, 3.1],
        [5.15, 0, -0.6],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 1.1, 8]} />
            <meshStandardMaterial color="#78350F" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <dodecahedronGeometry args={[0.72, 1]} />
            <meshStandardMaterial color="#10B981" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function HeroIsometricScene({ onExploreMap }: HeroIsometricSceneProps) {
  return (
    <ThreeCanvasGuard
      fallbackTitle="Verified Residential Driveway • 10m × 5m"
      className="h-[320px] sm:h-[390px] lg:h-[440px] w-full"
    >
      <div className="relative h-[320px] sm:h-[390px] lg:h-[440px] w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-b from-sky-100 via-indigo-50/40 to-slate-100 shadow-card">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [10.5, 8.2, 12.2], fov: 36 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#EFF6FF']} />
          <fog attach="fog" args={['#EFF6FF', 22, 38]} />
          <ambientLight intensity={0.68} />
          <directionalLight
            position={[9, 14, 10]}
            intensity={1.35}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={9}
            shadow-camera-bottom={-9}
          />
          <hemisphereLight args={['#DBEAFE', '#E2E8F0', 0.45]} />
          <Diorama onExploreMap={onExploreMap} />
          <OrbitControls
            makeDefault
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.65}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2.4}
          />
        </Canvas>
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-semibold">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-slate-700 shadow-sm backdrop-blur-sm">
            Drag to rotate • 3D Residential Driveway
          </span>
          <span className="rounded-full bg-sthavya-blue/90 px-2.5 py-1 text-white shadow-sm">
            10m × 5m Live Twin
          </span>
        </div>
      </div>
    </ThreeCanvasGuard>
  );
}
