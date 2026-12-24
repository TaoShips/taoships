export interface ReturnCostBreakdown {
  outboundShipping: number;
  returnLabel: number;
  handlingAndWriteoff: number;
}

export const DEFAULT_COST_BREAKDOWN: ReturnCostBreakdown = {
  outboundShipping: 6,
  returnLabel: 7,
  handlingAndWriteoff: 5,
};

export interface ReturnCostInputs {
  monthlyOrders: number;
  averageOrderValue: number;
  returnRatePct: number;
  sizingSharePct: number;
  costPerReturn: number;
  reductionPct: number;
  appMonthlyCost: number;
}

export interface ReturnCostMetrics {
  totalMonthlyReturns: number;
  sizingReturnsMonthly: number;
  sizingReturnsAnnual: number;
  monthlyHardCost: number;
  annualHardCost: number;
  monthlyRefundedRevenue: number;
  annualRefundedRevenue: number;
  avoidedReturnsMonthly: number;
  avoidedReturnsAnnual: number;
  monthlyHardSavings: number;
  annualHardSavings: number;
  monthlyRecoveredRevenue: number;
  annualRecoveredRevenue: number;
  returnsToBreakEven: number;
  roiMultiple: number;
}

export interface StorePreset {
  id: string;
  label: string;
  inputs: ReturnCostInputs;
}

export const STORE_PRESETS: StorePreset[] = [
  {
    id: 'starter',
    label: 'Starter Brand',
    inputs: {
      monthlyOrders: 150,
      averageOrderValue: 65,
      returnRatePct: 20,
      sizingSharePct: 55,
      costPerReturn: 18,
      reductionPct: 20,
      appMonthlyCost: 7.99,
    },
  },
  {
    id: 'growing',
    label: 'Growing Store',
    inputs: {
      monthlyOrders: 400,
      averageOrderValue: 78,
      returnRatePct: 24,
      sizingSharePct: 55,
      costPerReturn: 18,
      reductionPct: 20,
      appMonthlyCost: 7.99,
    },
  },
  {
    id: 'scaling',
    label: 'Scaling DTC',
    inputs: {
      monthlyOrders: 1500,
      averageOrderValue: 95,
      returnRatePct: 28,
      sizingSharePct: 55,
      costPerReturn: 18,
      reductionPct: 20,
      appMonthlyCost: 14.99,
    },
  },
];

function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function sanitizeInputs(inputs: ReturnCostInputs): ReturnCostInputs {
  return {
    monthlyOrders: clampNonNegative(inputs.monthlyOrders),
    averageOrderValue: clampNonNegative(inputs.averageOrderValue),
    returnRatePct: clampPct(inputs.returnRatePct),
    sizingSharePct: clampPct(inputs.sizingSharePct),
    costPerReturn: clampNonNegative(inputs.costPerReturn),
    reductionPct: clampPct(inputs.reductionPct),
    appMonthlyCost: clampNonNegative(inputs.appMonthlyCost),
  };
}

export function calculateReturnCosts(rawInputs: ReturnCostInputs): ReturnCostMetrics {
  const inputs = sanitizeInputs(rawInputs);

  const totalMonthlyReturns = inputs.monthlyOrders * (inputs.returnRatePct / 100);
  const sizingReturnsMonthly = totalMonthlyReturns * (inputs.sizingSharePct / 100);
  const sizingReturnsAnnual = sizingReturnsMonthly * 12;

  const monthlyHardCost = sizingReturnsMonthly * inputs.costPerReturn;
  const annualHardCost = monthlyHardCost * 12;

  const monthlyRefundedRevenue = sizingReturnsMonthly * inputs.averageOrderValue;
  const annualRefundedRevenue = monthlyRefundedRevenue * 12;

  const avoidedReturnsMonthly = sizingReturnsMonthly * (inputs.reductionPct / 100);
  const avoidedReturnsAnnual = avoidedReturnsMonthly * 12;

  const monthlyHardSavings = avoidedReturnsMonthly * inputs.costPerReturn;
  const annualHardSavings = monthlyHardSavings * 12;

  const monthlyRecoveredRevenue = avoidedReturnsMonthly * inputs.averageOrderValue;
  const annualRecoveredRevenue = monthlyRecoveredRevenue * 12;

  const returnsToBreakEven =
    inputs.appMonthlyCost > 0 && inputs.costPerReturn > 0
      ? Math.ceil(inputs.appMonthlyCost / inputs.costPerReturn)
      : 0;

  const roiMultiple =
    inputs.appMonthlyCost > 0 ? monthlyHardSavings / inputs.appMonthlyCost : 0;

  return {
    totalMonthlyReturns,
    sizingReturnsMonthly,
    sizingReturnsAnnual,
    monthlyHardCost,
    annualHardCost,
    monthlyRefundedRevenue,
    annualRefundedRevenue,
    avoidedReturnsMonthly,
    avoidedReturnsAnnual,
    monthlyHardSavings,
    annualHardSavings,
    monthlyRecoveredRevenue,
    annualRecoveredRevenue,
    returnsToBreakEven,
    roiMultiple,
  };
}

export function scaleBreakdownToTotal(
  totalPerReturn: number,
  base: ReturnCostBreakdown = DEFAULT_COST_BREAKDOWN,
): ReturnCostBreakdown {
  const safeTotal = clampNonNegative(totalPerReturn);
  const baseTotal =
    base.outboundShipping + base.returnLabel + base.handlingAndWriteoff;
  if (baseTotal <= 0 || safeTotal === 0) {
    return { outboundShipping: 0, returnLabel: 0, handlingAndWriteoff: 0 };
  }
  const outbound = Math.round((safeTotal * (base.outboundShipping / baseTotal)) * 10) / 10;
  const label = Math.round((safeTotal * (base.returnLabel / baseTotal)) * 10) / 10;
  const handling = Math.max(0, Math.round((safeTotal - outbound - label) * 10) / 10);
  return {
    outboundShipping: outbound,
    returnLabel: label,
    handlingAndWriteoff: handling,
  };
}

export function calculateBreakdownLosses(
  sizingReturnsMonthly: number,
  breakdown: ReturnCostBreakdown,
): {
  outboundMonthly: number;
  returnLabelMonthly: number;
  handlingMonthly: number;
  totalPerReturn: number;
} {
  const outbound = clampNonNegative(breakdown.outboundShipping);
  const label = clampNonNegative(breakdown.returnLabel);
  const handling = clampNonNegative(breakdown.handlingAndWriteoff);
  const safeReturns = clampNonNegative(sizingReturnsMonthly);
  return {
    outboundMonthly: safeReturns * outbound,
    returnLabelMonthly: safeReturns * label,
    handlingMonthly: safeReturns * handling,
    totalPerReturn: Math.round((outbound + label + handling) * 10) / 10,
  };
}

export function formatCurrency(value: number, showDecimals = false): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatCount(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatShareSummary(
  inputs: ReturnCostInputs,
  metrics: ReturnCostMetrics,
): string {
  const clean = sanitizeInputs(inputs);
  return [
    'Apparel Sizing Return Cost Estimate (taoships.com)',
    `Orders/mo: ${clean.monthlyOrders} | AOV: ${formatCurrency(clean.averageOrderValue)} | Return rate: ${clean.returnRatePct}% | Sizing share: ${clean.sizingSharePct}%`,
    `Sizing returns: ${formatCount(metrics.sizingReturnsMonthly)}/mo (${formatCount(metrics.sizingReturnsAnnual)}/yr)`,
    `Direct logistics loss: ${formatCurrency(metrics.monthlyHardCost)}/mo (${formatCurrency(metrics.annualHardCost)}/yr) at ${formatCurrency(clean.costPerReturn)}/return`,
    `Refunded revenue at risk: ${formatCurrency(metrics.monthlyRefundedRevenue)}/mo (${formatCurrency(metrics.annualRefundedRevenue)}/yr)`,
    `With ${clean.reductionPct}% fewer sizing returns: save ${formatCurrency(metrics.monthlyHardSavings)}/mo (${formatCurrency(metrics.annualHardSavings)}/yr) in direct costs + retain ${formatCurrency(metrics.monthlyRecoveredRevenue)}/mo in sales`,
    clean.appMonthlyCost > 0 && metrics.returnsToBreakEven > 0
      ? `Break-even at ${formatCurrency(clean.appMonthlyCost, true)}/mo: ${metrics.returnsToBreakEven} avoided return${metrics.returnsToBreakEven === 1 ? '' : 's'}/mo`
      : 'Calculate yours: https://taoships.com/tools/apparel-return-cost-calculator',
  ].join('\n');
}
