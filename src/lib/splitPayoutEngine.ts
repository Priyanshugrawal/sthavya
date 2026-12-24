import { SplitPayoutBreakdown } from '@/types/sthavya';

/**
 * Configurable Host / Platform Split Payout Engine
 * Default: 85% Host Share / 15% STHAVYA Platform Commission
 */
export function calculateSplitPayout(
  grandTotal: number,
  commissionPercent: number
): SplitPayoutBreakdown {
  const safeTotal = Math.max(0, Number(grandTotal) || 0);
  const safePct = Math.min(40, Math.max(0, Number(commissionPercent) || 0));

  const platformCommission = Number(((safeTotal * safePct) / 100).toFixed(2));
  const hostShare = Number((safeTotal - platformCommission).toFixed(2));

  return {
    grandTotal: Number(safeTotal.toFixed(2)),
    commissionPercent: safePct,
    platformCommission,
    hostShare,
  };
}

export function formatINR(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}
