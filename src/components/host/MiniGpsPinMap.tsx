'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const lastRef = useRef('');
  useEffect(() => {
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    if (lastRef.current !== key) {
      lastRef.current = key;
      map.flyTo([lat, lng], 15, { duration: 0.6 });
    }
  }, [lat, lng, map]);
  return null;
}

function ClickPicker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    },
  });
  return null;
}

export default function MiniGpsPinMap({
  lat,
  lng,
  onChange,
}: {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}) {
  const pinIcon = useMemo(
    () =>
      L.divIcon({
        className: 'sthavya-pin-icon',
        html: `
          <div class="sthavya-pin-wrapper" style="cursor:grab;">
            <div class="sthavya-pin-pill" style="background:#1E32B8;color:#fff;">
              <span>📍 Driveway Pin</span>
            </div>
            <div class="sthavya-pin-arrow" style="border-top-color:#1E32B8;"></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      }),
    []
  );

  return (
    <div className="h-52 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      <MapContainer center={[lat, lng]} zoom={15} className="h-full w-full z-10">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Recenter lat={lat} lng={lng} />
        <ClickPicker onPick={onChange} />
        <Marker
          position={[lat, lng]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const m = e.target as L.Marker;
              const p = m.getLatLng();
              onChange(Number(p.lat.toFixed(5)), Number(p.lng.toFixed(5)));
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
