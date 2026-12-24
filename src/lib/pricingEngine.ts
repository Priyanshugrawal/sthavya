import {
  Booking,
  CityName,
  DynamicPriceQuote,
  ParkingSpace,
  PlatformConfig,
  VehicleType,
} from '@/types/sthavya';

/**
 * Explainable Dynamic Demand Pricing Engine
 *
 * zoneOccupancyRatio = (active & reserved slots in that city) / (total approved slots in that city)
 * rawMultiplier = 0.85 + (0.50 * zoneOccupancyRatio)
 * clamped between config.minDemandMultiplier (0.85) and config.maxDemandMultiplier (1.35)
 */
export function calculateDynamicPrice(params: {
  city: CityName;
  vehicleType: VehicleType;
  baseRate: number;
  spaces: ParkingSpace[];
  bookings: Booking[];
  config: PlatformConfig;
}): DynamicPriceQuote {
  const { city, vehicleType, baseRate, spaces, bookings, config } = params;

  const approvedCitySpaces = spaces.filter(
    (s) => s.city === city && s.approvalStatus === 'approved' && s.isOpen
  );

  const totalCitySlots = approvedCitySpaces.reduce(
    (sum, s) => sum + (vehicleType === 'car' ? s.carCapacity : s.bikeCapacity),
    0
  );

  const occupiedCitySlots = bookings.filter(
    (b) =>
      b.city === city &&
      b.vehicleType === vehicleType &&
      (b.status === 'active' || b.status === 'reserved' || b.status === 'overtime')
  ).length;

  const zoneOccupancyRatio =
    totalCitySlots > 0 ? Math.min(1, occupiedCitySlots / totalCitySlots) : 0;

  const rawMultiplier = 0.85 + 0.5 * zoneOccupancyRatio;
  const multiplier = Math.min(
    config.maxDemandMultiplier,
    Math.max(config.minDemandMultiplier, Number(rawMultiplier.toFixed(2)))
  );

  const dynamicHourlyRate = Math.max(5, Math.round(baseRate * multiplier));
  const occupancyPercent = Math.round(zoneOccupancyRatio * 100);
  const deltaPercent = Math.round((multiplier - 1) * 100);

  let demandLabel: DynamicPriceQuote['demandLabel'] = 'Standard';
  if (multiplier < 0.96) {
    demandLabel = 'Low Demand';
  } else if (multiplier > 1.12) {
    demandLabel = 'Peak Demand';
  }

  const isSurge = zoneOccupancyRatio >= 0.75 || multiplier > 1.12;

  const deltaText =
    deltaPercent > 0
      ? `+${deltaPercent}%`
      : deltaPercent < 0
        ? `${deltaPercent}%`
        : 'Base';

  const explanation =
    demandLabel === 'Peak Demand'
      ? `Peak Demand (${deltaText}): ${occupancyPercent}% of ${city} ${vehicleType} slots currently occupied`
      : demandLabel === 'Low Demand'
        ? `Low Demand (${deltaText}): ${occupancyPercent}% of ${city} ${vehicleType} slots occupied — off-peak savings`
        : `Standard Rate (${deltaText}): ${occupancyPercent}% of ${city} ${vehicleType} slots currently occupied`;

  return {
    dynamicHourlyRate,
    baseRate,
    multiplier,
    zoneOccupancyRatio,
    occupancyPercent,
    isSurge,
    demandLabel,
    explanation,
  };
}
