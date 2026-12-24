import { OvertimeCalculation } from '@/types/sthavya';

/**
 * Grace Period & Automated Overtime Calculator
 *
 * extraMinutes = max(0, floor((now - endTime) / 60000))
 * If extraMinutes <= gracePeriodMinutes: billableMinutes = 0, overtimeFee = 0, inGracePeriod = extraMinutes > 0
 * Else: billableMinutes = extraMinutes - gracePeriodMinutes
 *       overtimeFee = ceil(billableMinutes * (appliedDynamicRate / 60) * overtimeSurgeFactor)
 */
export function calculateOvertime(params: {
  endTimeIso: string;
  nowMs?: number;
  appliedDynamicRate: number;
  gracePeriodMinutes: number;
  overtimeSurgeFactor: number;
}): OvertimeCalculation {
  const {
    endTimeIso,
    nowMs = Date.now(),
    appliedDynamicRate,
    gracePeriodMinutes,
    overtimeSurgeFactor,
  } = params;

  const endMs = new Date(endTimeIso).getTime();
  const extraMinutes = Math.max(0, Math.floor((nowMs - endMs) / 60000));

  if (extraMinutes <= gracePeriodMinutes) {
    return {
      extraMinutes,
      billableMinutes: 0,
      inGracePeriod: extraMinutes > 0,
      overtimeFee: 0,
    };
  }

  const billableMinutes = extraMinutes - gracePeriodMinutes;
  const overtimeFee = Math.ceil(
    billableMinutes * (appliedDynamicRate / 60) * overtimeSurgeFactor
  );

  return {
    extraMinutes,
    billableMinutes,
    inGracePeriod: false,
    overtimeFee,
  };
}
