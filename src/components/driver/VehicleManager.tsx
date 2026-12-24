'use client';

import React, { useState } from 'react';
import { Bike, Car, Plus, Trash2 } from 'lucide-react';
import { useSthavya } from '@/lib/store';
import { VehicleType } from '@/types/sthavya';

export function VehicleManager() {
  const { vehicles, addVehicle, removeVehicle } = useSthavya();
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [type, setType] = useState<VehicleType>('car');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim()) return;
    addVehicle({
      plateNumber: plate.trim().toUpperCase(),
      model: model.trim() || (type === 'car' ? 'Maruti Swift' : 'Honda Activa'),
      type,
    });
    setPlate('');
    setModel('');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-sthavya-ink">My Vehicles</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Save Chhattisgarh / pan-India number plates for 1-tap instant booking &amp; gate verification.
        </p>
      </div>

      {/* Add vehicle form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card space-y-3"
      >
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Add New Vehicle
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            placeholder="Plate (e.g. CG 07 AB 1234)"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold uppercase tracking-wider focus:border-sthavya-blue focus:outline-none"
            required
          />
          <input
            type="text"
            placeholder="Model (e.g. Tata Nexon)"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium focus:border-sthavya-blue focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setType('car')}
              className={`inline-flex items-center justify-center gap-1 rounded-lg text-xs font-bold ${
                type === 'car' ? 'bg-white text-sthavya-blue shadow-sm' : 'text-slate-600'
              }`}
            >
              <Car className="h-3.5 w-3.5" />
              Car
            </button>
            <button
              type="button"
              onClick={() => setType('bike')}
              className={`inline-flex items-center justify-center gap-1 rounded-lg text-xs font-bold ${
                type === 'bike' ? 'bg-white text-sthavya-blue shadow-sm' : 'text-slate-600'
              }`}
            >
              <Bike className="h-3.5 w-3.5" />
              Bike
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sthavya-blue px-4 py-2.5 text-xs font-extrabold text-white hover:bg-sthavya-blue-hover transition-colors"
        >
          <Plus className="h-4 w-4" />
          Save Vehicle
        </button>
      </form>

      {/* Saved vehicles list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sthavya-blue-soft text-sthavya-blue">
                {v.type === 'car' ? (
                  <Car className="h-5 w-5" />
                ) : (
                  <Bike className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-mono text-sm font-extrabold tracking-wider text-sthavya-ink truncate">
                  {v.plateNumber}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {v.model} • {v.type === 'car' ? '4-Wheeler' : '2-Wheeler'}
                </p>
              </div>
            </div>
            {vehicles.length > 1 && (
              <button
                type="button"
                onClick={() => removeVehicle(v.id)}
                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                aria-label={`Remove ${v.plateNumber}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
