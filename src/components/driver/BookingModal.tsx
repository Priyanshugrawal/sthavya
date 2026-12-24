'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bike,
  Calendar,
  Car,
  Clock,
  Plus,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { ParkingBay, ParkingSpace, VehicleType } from '@/types/sthavya';
import { useSthavya } from '@/lib/store';
import { calculateDynamicPrice } from '@/lib/pricingEngine';
import { checkSlotAvailability } from '@/lib/slotLockEngine';
import { calculateSplitPayout } from '@/lib/splitPayoutEngine';

interface BookingModalProps {
  space: ParkingSpace;
  initialVehicleType: VehicleType;
  selectedBay: ParkingBay | null;
  onClose: () => void;
  onConfirmAndPay: (details: {
    spaceId: string;
    vehiclePlate: string;
    vehicleType: VehicleType;
    driverName: string;
    bayId?: string;
    bayLabel?: string;
    bookingMode: 'instant' | 'advance';
    startTimeIso: string;
    durationHours: number;
    appliedDynamicRate: number;
    baseTotal: number;
    demandLabel: 'Low Demand' | 'Standard' | 'Peak Demand';
  }) => void;
}

export function BookingModal({
  space,
  initialVehicleType,
  selectedBay,
  onClose,
  onConfirmAndPay,
}: BookingModalProps) {
  const { vehicles, addVehicle, spaces, bookings, config } = useSthavya();

  const [bookingMode, setBookingMode] = useState<'instant' | 'advance'>('instant');
  const [vehicleType, setVehicleType] = useState<VehicleType>(initialVehicleType);
  const [durationHours, setDurationHours] = useState<number>(2);
  const [driverName, setDriverName] = useState('Aarav Sharma');

  const defaultDate = new Date().toISOString().slice(0, 10);
  const [advanceDate, setAdvanceDate] = useState(defaultDate);
  const [advanceTime, setAdvanceTime] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    return `${String(d.getHours()).padStart(2, '0')}:00`;
  });

  const matchingVehicles = vehicles.filter((v) => v.type === vehicleType);
  const [selectedPlate, setSelectedPlate] = useState<string>(
    matchingVehicles[0]?.plateNumber || vehicles[0]?.plateNumber || ''
  );
  const [addingPlate, setAddingPlate] = useState(false);
  const [newPlate, setNewPlate] = useState('');
  const [newModel, setNewModel] = useState('');

  const startTimeIso = useMemo(() => {
    if (bookingMode === 'instant') {
      return new Date().toISOString();
    }
    const parsed = new Date(`${advanceDate}T${advanceTime}:00`);
    return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
  }, [bookingMode, advanceDate, advanceTime]);

  const endTimeIso = useMemo(
    () => new Date(new Date(startTimeIso).getTime() + durationHours * 3600000).toISOString(),
    [startTimeIso, durationHours]
  );

  const availability = useMemo(
    () =>
      checkSlotAvailability({
        space,
        vehicleType,
        requestedStartIso: startTimeIso,
        requestedEndIso: endTimeIso,
        bookings,
      }),
    [space, vehicleType, startTimeIso, endTimeIso, bookings]
  );

  const baseRate = vehicleType === 'car' ? space.baseRateCar : space.baseRateBike;
  const quote = useMemo(
    () =>
      calculateDynamicPrice({
        city: space.city,
        vehicleType,
        baseRate,
        spaces,
        bookings,
        config,
      }),
    [space.city, vehicleType, baseRate, spaces, bookings, config]
  );

  const baseTotal = Math.round(quote.dynamicHourlyRate * durationHours);
  const split = calculateSplitPayout(baseTotal, config.commissionPercent);

  const handleSaveNewPlate = () => {
    if (!newPlate.trim()) return;
    const saved = addVehicle({
      plateNumber: newPlate.trim().toUpperCase(),
      type: vehicleType,
      model: newModel.trim() || (vehicleType === 'car' ? 'Sedan / SUV' : 'Scooter / Bike'),
    });
    setSelectedPlate(saved.plateNumber);
    setNewPlate('');
    setNewModel('');
    setAddingPlate(false);
  };

  const handleContinue = () => {
    if (availability.isFull || !selectedPlate.trim()) return;
    onConfirmAndPay({
      spaceId: space.id,
      vehiclePlate: selectedPlate.trim().toUpperCase(),
      vehicleType,
      driverName: driverName.trim() || 'Aarav Sharma',
      bayId: selectedBay?.type === vehicleType ? selectedBay.id : undefined,
      bayLabel: selectedBay?.type === vehicleType ? selectedBay.label : undefined,
      bookingMode,
      startTimeIso,
      durationHours,
      appliedDynamicRate: quote.dynamicHourlyRate,
      baseTotal,
      demandLabel: quote.demandLabel,
    });
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white shadow-float border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-sthavya-blue">
              Reserve Residential Bay
            </p>
            <h2 className="text-lg font-extrabold text-sthavya-ink leading-tight mt-0.5">
              {space.title}
            </h2>
            {selectedBay && selectedBay.type === vehicleType && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-sthavya-blue-soft px-2 py-0.5 text-[11px] font-bold text-sthavya-blue">
                Locked Bay: {selectedBay.label}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-sthavya-ink"
            aria-label="Close booking modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Instant vs Advance toggle */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setBookingMode('instant')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold transition-all ${
                bookingMode === 'instant'
                  ? 'bg-white text-sthavya-blue shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Park Now (Instant)
            </button>
            <button
              type="button"
              onClick={() => setBookingMode('advance')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold transition-all ${
                bookingMode === 'advance'
                  ? 'bg-white text-sthavya-blue shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Book in Advance
            </button>
          </div>

          {bookingMode === 'advance' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={advanceDate}
                  onChange={(e) => setAdvanceDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold focus:border-sthavya-blue focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  value={advanceTime}
                  onChange={(e) => setAdvanceTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold focus:border-sthavya-blue focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Vehicle Type */}
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
              Vehicle Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setVehicleType('car');
                  const firstCar = vehicles.find((v) => v.type === 'car');
                  if (firstCar) setSelectedPlate(firstCar.plateNumber);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all ${
                  vehicleType === 'car'
                    ? 'border-sthavya-blue bg-sthavya-blue-soft text-sthavya-blue'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <Car className="h-4 w-4" />
                Car (₹{space.baseRateCar}/hr base)
              </button>
              <button
                type="button"
                onClick={() => {
                  setVehicleType('bike');
                  const firstBike = vehicles.find((v) => v.type === 'bike');
                  if (firstBike) setSelectedPlate(firstBike.plateNumber);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition-all ${
                  vehicleType === 'bike'
                    ? 'border-sthavya-blue bg-sthavya-blue-soft text-sthavya-blue'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <Bike className="h-4 w-4" />
                Bike (₹{space.baseRateBike}/hr base)
              </button>
            </div>
          </div>

          {/* Duration Picker */}
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
              <Clock className="inline h-3 w-3 mr-1" />
              Duration
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => setDurationHours(hrs)}
                  className={`rounded-xl border py-2 text-xs font-extrabold transition-all ${
                    durationHours === hrs
                      ? 'border-sthavya-blue bg-sthavya-blue text-white shadow-sm'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {hrs} {hrs === 1 ? 'hr' : 'hrs'}
                </button>
              ))}
            </div>
          </div>

          {/* Live Slot Lock Status */}
          {availability.isFull ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-extrabold">{availability.message}</p>
                <p className="text-[11px] mt-0.5">
                  Zero double-booking enforced. Choose a different time window or vehicle type.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                {availability.message}
              </span>
              <span className="text-[10px] uppercase tracking-wider">Lock Ready</span>
            </div>
          )}

          {/* Driver Name + Vehicle Number Plate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Driver Name
              </label>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold focus:border-sthavya-blue focus:outline-none"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-600">
                  Number Plate
                </label>
                <button
                  type="button"
                  onClick={() => setAddingPlate((p) => !p)}
                  className="inline-flex items-center gap-0.5 text-[11px] font-bold text-sthavya-blue hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Add New
                </button>
              </div>
              <select
                value={selectedPlate}
                onChange={(e) => setSelectedPlate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-extrabold uppercase tracking-wider focus:border-sthavya-blue focus:outline-none bg-white"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.plateNumber}>
                    {v.plateNumber} ({v.type.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {addingPlate && (
            <div className="rounded-xl border border-indigo-200 bg-sthavya-blue-soft/50 p-3 space-y-2">
              <p className="text-[11px] font-extrabold text-sthavya-blue">
                Quick Register Vehicle Plate
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="CG 07 AB 1234"
                  value={newPlate}
                  onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold uppercase focus:border-sthavya-blue focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Model (e.g. Swift)"
                  value={newModel}
                  onChange={(e) => setNewModel(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-sthavya-blue focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveNewPlate}
                className="rounded-lg bg-sthavya-blue px-3 py-1.5 text-xs font-bold text-white"
              >
                Save &amp; Select
              </button>
            </div>
          )}

          {/* Itemized Fare Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Base rate ({vehicleType})</span>
              <span className="font-semibold">₹{baseRate}/hr</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Dynamic rate ({quote.demandLabel})</span>
              <span className="font-bold text-sthavya-blue">
                ₹{quote.dynamicHourlyRate}/hr ({quote.multiplier}×)
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Duration</span>
              <span className="font-semibold">{durationHours} hrs</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-sthavya-ink">
              <span>Total Payable</span>
              <span>₹{baseTotal}</span>
            </div>
            <p className="text-[11px] text-slate-500 pt-1">
              Split transparency: <strong className="text-emerald-700">₹{split.hostShare} ({100 - config.commissionPercent}%)</strong> directly to Homeowner • <strong className="text-sthavya-blue">₹{split.platformCommission} ({config.commissionPercent}%)</strong> STHAVYA fee.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-white">
          <button
            type="button"
            disabled={availability.isFull || !selectedPlate.trim()}
            onClick={handleContinue}
            className="w-full rounded-xl bg-sthavya-blue py-3 text-sm font-extrabold text-white shadow-sm hover:bg-sthavya-blue-hover transition-all disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed"
          >
            {availability.isFull
              ? 'Slot Full for Selected Time Window'
              : `Proceed to UPI Checkout • ₹${baseTotal}`}
          </button>
        </div>
      </div>
    </div>
  );
}
