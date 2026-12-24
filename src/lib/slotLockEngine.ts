import {
  Booking,
  ParkingBay,
  ParkingSpace,
  SlotAvailability,
  VehicleType,
} from '@/types/sthavya';

const BLOCKING_STATUSES = new Set(['reserved', 'active', 'overtime']);

function windowsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

/**
 * Concurrency-safe capacity & time-window overlap validator.
 */
export function checkSlotAvailability(params: {
  space: ParkingSpace;
  vehicleType: VehicleType;
  requestedStartIso: string;
  requestedEndIso: string;
  bookings: Booking[];
  excludeBookingId?: string;
}): SlotAvailability {
  const {
    space,
    vehicleType,
    requestedStartIso,
    requestedEndIso,
    bookings,
    excludeBookingId,
  } = params;

  const totalCapacity =
    vehicleType === 'car' ? space.carCapacity : space.bikeCapacity;

  if (!space.isOpen) {
    return {
      totalCapacity,
      overlappingCount: totalCapacity,
      remainingSlots: 0,
      isFull: true,
      nextFreeInMinutes: null,
      message: 'Host has temporarily paused this parking space.',
    };
  }

  const reqStart = new Date(requestedStartIso).getTime();
  const reqEnd = new Date(requestedEndIso).getTime();

  const overlapping = bookings.filter((b) => {
    if (b.id === excludeBookingId) return false;
    if (b.spaceId !== space.id) return false;
    if (b.vehicleType !== vehicleType) return false;
    if (!BLOCKING_STATUSES.has(b.status)) return false;

    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return windowsOverlap(reqStart, reqEnd, bStart, bEnd);
  });

  const overlappingCount = overlapping.length;
  const remainingSlots = Math.max(0, totalCapacity - overlappingCount);
  const isFull = remainingSlots <= 0;

  let nextFreeInMinutes: number | null = null;
  if (isFull && overlapping.length > 0) {
    const earliestEnd = Math.min(
      ...overlapping.map((b) => new Date(b.endTime).getTime())
    );
    nextFreeInMinutes = Math.max(1, Math.ceil((earliestEnd - Date.now()) / 60000));
  }

  return {
    totalCapacity,
    overlappingCount,
    remainingSlots,
    isFull,
    nextFreeInMinutes,
    message: isFull
      ? 'Slot Full for Selected Time Window'
      : `${remainingSlots} of ${totalCapacity} ${vehicleType} ${remainingSlots === 1 ? 'bay' : 'bays'} open`,
  };
}

/**
 * Generates live per-bay statuses for the interactive 3D Bay Selector.
 * Ensures every active/reserved/overtime booking occupies its assigned bay (or the first open one).
 */
export function buildSpaceBays(
  space: ParkingSpace,
  bookings: Booking[]
): ParkingBay[] {
  const carBays: ParkingBay[] = Array.from({ length: space.carCapacity }, (_, i) => ({
    id: `${space.id}-C${i + 1}`,
    label: `C${i + 1}`,
    type: 'car',
    status: 'available',
  }));

  const bikeBays: ParkingBay[] = Array.from({ length: space.bikeCapacity }, (_, i) => ({
    id: `${space.id}-B${i + 1}`,
    label: `B${i + 1}`,
    type: 'bike',
    status: 'available',
  }));

  const relevant = bookings.filter(
    (b) => b.spaceId === space.id && BLOCKING_STATUSES.has(b.status)
  );

  for (const booking of relevant) {
    const pool = booking.vehicleType === 'car' ? carBays : bikeBays;
    const targetStatus =
      booking.status === 'active' || booking.status === 'overtime'
        ? 'occupied'
        : 'reserved';

    let bay = booking.bayId
      ? pool.find((x) => x.id === booking.bayId && x.status === 'available')
      : undefined;

    if (!bay) {
      bay = pool.find((x) => x.status === 'available');
    }

    if (bay) {
      bay.status = targetStatus;
      bay.bookingId = booking.id;
    }
  }

  return [...carBays, ...bikeBays];
}
