'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { Compass, Layers, RotateCcw } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ParkingBay, ParkingSpace, VehicleType } from '@/types/sthavya';
import { ThreeCanvasGuard } from './ThreeCanvasGuard';
import {
  CctvCameraMesh,
  GateQrStandee,
  ProceduralScooter,
  ProceduralSedan,
} from './ProceduralVehicles';

interface BaySelector3DProps {
  space: ParkingSpace;
  bays: ParkingBay[];
  selectedVehicleType: VehicleType;
  selectedBayId: string | null;
  onSelectBay: (bay: ParkingBay) => void;
}

type CameraPreset = 'iso' | 'top' | 'reset';

interface BayLayoutItem {
  bay: ParkingBay;
  x: number;
  z: number;
  w: number;
  d: number;
}

function computeBayLayout(
  lengthM: number,
  widthM: number,
  bays: ParkingBay[]
): BayLayoutItem[] {
  const carBays = bays.filter((b) => b.type === 'car');
  const bikeBays = bays.filter((b) => b.type === 'bike');
  const items: BayLayoutItem[] = [];

  const padW = Math.max(7.5, lengthM);
  const padD = Math.max(4.6, widthM);

  const carW = 2.0;
  const carD = Math.min(3.5, padD * 0.72);
  const bikeW = 0.92;
  const bikeD = Math.min(1.9, padD * 0.42);

  const totalCarWidth = carBays.length * (carW + 0.35);
  const startX = -padW / 2 + 0.4;

  carBays.forEach((bay, idx) => {
    items.push({
      bay,
      x: startX + carW / 2 + idx * (carW + 0.35),
      z: -0.15,
      w: carW,
      d: carD,
    });
  });

  const bikeAreaStartX = Math.min(padW / 2 - 1.1, startX + totalCarWidth + 0.35);
  const maxBikesPerRow = Math.max(1, Math.floor((padW / 2 - bikeAreaStartX + 1.0) / (bikeW + 0.25)));

  bikeBays.forEach((bay, idx) => {
    const col = idx % Math.max(2, maxBikesPerRow);
    const row = Math.floor(idx / Math.max(2, maxBikesPerRow));
    const bx = bikeAreaStartX + bikeW / 2 + col * (bikeW + 0.22);
    const bz = -padD * 0.22 + row * (bikeD + 0.3);
    items.push({
      bay,
      x: Math.min(padW / 2 - bikeW / 2 - 0.15, bx),
      z: Math.min(padD / 2 - bikeD / 2 - 0.25, bz),
      w: bikeW,
      d: bikeD,
    });
  });

  return items;
}

function GlidingPreviewVehicle({
  type,
  targetX,
  targetZ,
}: {
  type: VehicleType;
  targetX: number;
  targetZ: number;
}) {
  const groupRef = useRef<import('three').Group>(null);
  const currentPos = useRef({ x: targetX, z: targetZ + 4.2 });

  useEffect(() => {
    currentPos.current.z = targetZ + 3.6;
    currentPos.current.x = targetX;
  }, [targetX, targetZ, type]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const step = Math.min(1, delta * 5.2);
    currentPos.current.x += (targetX - currentPos.current.x) * step;
    currentPos.current.z += (targetZ - currentPos.current.z) * step;
    groupRef.current.position.set(currentPos.current.x, 0.05, currentPos.current.z);
  });

  return (
    <group ref={groupRef}>
      {type === 'car' ? (
        <ProceduralSedan color="#1E32B8" />
      ) : (
        <ProceduralScooter color="#1E32B8" />
      )}
    </group>
  );
}

function CameraController({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    if (preset === 'top') {
      camera.position.set(0.01, 14.5, 0.01);
    } else {
      camera.position.set(8.5, 7.2, 9.8);
    }
    camera.lookAt(0, 0, 0);
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
  }, [preset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      minDistance={5.5}
      maxDistance={20}
      maxPolarAngle={Math.PI / 2.2}
    />
  );
}

function InteractiveDrivewayScene({
  space,
  bays,
  selectedVehicleType,
  selectedBayId,
  onSelectBay,
  cameraPreset,
}: BaySelector3DProps & { cameraPreset: CameraPreset }) {
  const [hoveredBayId, setHoveredBayId] = useState<string | null>(null);

  const padW = Math.max(8, space.lengthM);
  const padD = Math.max(5, space.widthM);
  const hasCovered = space.amenities.includes('Covered');
  const hasCctv = space.amenities.includes('CCTV');

  const layout = useMemo(
    () => computeBayLayout(padW, padD, bays),
    [padW, padD, bays]
  );

  const selectedLayout = layout.find((item) => item.bay.id === selectedBayId);

  return (
    <>
      <color attach="background" args={['#F1F5F9']} />
      <ambientLight intensity={0.72} />
      <directionalLight
        position={[7, 12, 8]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <CameraController preset={cameraPreset} />

      <group>
        {/* Driveway concrete slab */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[padW + 1.2, 0.2, padD + 1.2]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
        </mesh>

        {/* Gate Entrance Strip */}
        <mesh position={[0, 0.015, padD / 2 + 0.35]}>
          <boxGeometry args={[padW * 0.48, 0.03, 0.35]} />
          <meshStandardMaterial color="#1E32B8" />
        </mesh>

        {/* Rear Compound Wall */}
        <mesh position={[0, 1.15, -padD / 2 - 0.35]} castShadow receiveShadow>
          <boxGeometry args={[padW + 1.1, 2.3, 0.28]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
        </mesh>

        {/* Optional CCTV camera */}
        {hasCctv && (
          <CctvCameraMesh
            position={[-padW / 2 + 0.5, 2.05, -padD / 2 - 0.15]}
            rotationY={0.45}
          />
        )}

        {/* Optional Covered Carport Roof */}
        {hasCovered && (
          <group>
            <mesh position={[0, 2.55, 0]} castShadow>
              <boxGeometry args={[padW + 0.6, 0.12, padD + 0.4]} />
              <meshStandardMaterial color="#1E32B8" transparent opacity={0.14} />
            </mesh>
            {[
              [-padW / 2, -padD / 2],
              [padW / 2, -padD / 2],
              [-padW / 2, padD / 2],
              [padW / 2, padD / 2],
            ].map(([px, pz], i) => (
              <mesh key={i} position={[px, 1.25, pz]} castShadow>
                <boxGeometry args={[0.14, 2.5, 0.14]} />
                <meshStandardMaterial color="#334155" metalness={0.5} />
              </mesh>
            ))}
          </group>
        )}

        {/* STHAVYA Branded Gate QR Standee */}
        <GateQrStandee
          position={[padW / 2 + 0.15, 0, padD / 2 + 0.4]}
          rotationY={-0.35}
        />

        {/* Render each interactive parking bay */}
        {layout.map(({ bay, x, z, w, d }) => {
          const isSelected = selectedBayId === bay.id;
          const isHovered = hoveredBayId === bay.id;
          const isAvailable = bay.status === 'available';
          const matchesType = bay.type === selectedVehicleType;
          const canPick = isAvailable && matchesType;

          const baseColor = isSelected
            ? '#1E32B8'
            : bay.status === 'occupied'
              ? '#EF4444'
              : bay.status === 'reserved'
                ? '#F59E0B'
                : matchesType
                  ? '#10B981'
                  : '#94A3B8';

          return (
            <group
              key={bay.id}
              position={[x, isHovered && canPick ? 0.08 : 0.02, z]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredBayId(bay.id);
                if (canPick) document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredBayId(null);
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (isAvailable) onSelectBay(bay);
              }}
            >
              {/* Floor bay pad */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[w, d]} />
                <meshStandardMaterial
                  color={baseColor}
                  emissive={isSelected ? '#1E32B8' : isAvailable && matchesType ? '#10B981' : '#000000'}
                  emissiveIntensity={isSelected ? 0.45 : isHovered && canPick ? 0.4 : 0.15}
                  transparent
                  opacity={isSelected ? 0.72 : bay.status === 'available' ? 0.48 : 0.32}
                />
              </mesh>

              {/* Bay outline */}
              <mesh position={[0, 0.008, -d / 2]}>
                <boxGeometry args={[w, 0.01, 0.06]} />
                <meshStandardMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[-w / 2, 0.008, 0]}>
                <boxGeometry args={[0.06, 0.01, d]} />
                <meshStandardMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[w / 2, 0.008, 0]}>
                <boxGeometry args={[0.06, 0.01, d]} />
                <meshStandardMaterial color="#FFFFFF" />
              </mesh>

              {/* Parked vehicle or wireframe */}
              {bay.status === 'occupied' &&
                (bay.type === 'car' ? (
                  <ProceduralSedan color="#475569" position={[0, 0.02, 0]} />
                ) : (
                  <ProceduralScooter color="#334155" position={[0, 0.02, 0]} />
                ))}
              {bay.status === 'reserved' &&
                (bay.type === 'car' ? (
                  <ProceduralSedan
                    color="#D97706"
                    position={[0, 0.02, 0]}
                    wireframe
                    opacity={0.75}
                  />
                ) : (
                  <ProceduralScooter
                    color="#D97706"
                    position={[0, 0.02, 0]}
                    wireframe
                    opacity={0.75}
                  />
                ))}

              {/* Crisp floating label */}
              <Html position={[0, bay.status === 'available' ? 0.5 : 1.15, 0]} center>
                <button
                  type="button"
                  onClick={() => {
                    if (isAvailable) onSelectBay(bay);
                  }}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold shadow-sm whitespace-nowrap border ${
                    isSelected
                      ? 'bg-sthavya-blue text-white border-white'
                      : bay.status === 'occupied'
                        ? 'bg-red-600 text-white border-white/80 cursor-not-allowed'
                        : bay.status === 'reserved'
                          ? 'bg-amber-500 text-white border-white/80 cursor-not-allowed'
                          : 'bg-emerald-600 text-white border-white hover:scale-105'
                  }`}
                >
                  {bay.label}
                </button>
              </Html>
            </group>
          );
        })}

        {/* Animated preview vehicle gliding into the user's selected bay */}
        {selectedLayout && (
          <GlidingPreviewVehicle
            type={selectedLayout.bay.type}
            targetX={selectedLayout.x}
            targetZ={selectedLayout.z}
          />
        )}
      </group>
    </>
  );
}

export default function BaySelector3D(props: BaySelector3DProps) {
  const [preset, setPreset] = useState<CameraPreset>('iso');

  return (
    <ThreeCanvasGuard
      fallbackTitle={`${props.space.dimensions} • Tap a green bay below`}
      className="h-64 w-full"
    >
      <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [8.5, 7.2, 9.8], fov: 38 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <InteractiveDrivewayScene {...props} cameraPreset={preset} />
        </Canvas>

        {/* Camera control strip */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-xl bg-white/90 p-1 shadow-sm backdrop-blur-sm border border-slate-200/80">
          <button
            type="button"
            onClick={() => setPreset('top')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
              preset === 'top'
                ? 'bg-sthavya-blue text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="h-3 w-3" />
            Top View
          </button>
          <button
            type="button"
            onClick={() => setPreset('iso')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
              preset === 'iso'
                ? 'bg-sthavya-blue text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Compass className="h-3 w-3" />
            Isometric
          </button>
          <button
            type="button"
            onClick={() => setPreset('reset')}
            title="Reset camera"
            className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        {/* Legend strip */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-emerald-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Open
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-amber-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Reserved
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-red-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Occupied
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-sthavya-blue shadow-sm">
            <span className="h-2 w-2 rounded-full bg-sthavya-blue" />
            Selected
          </span>
        </div>
      </div>
    </ThreeCanvasGuard>
  );
}
