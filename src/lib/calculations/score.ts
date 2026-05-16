import type { ScoreResult } from "@/types";
import type { UoMType } from "@prisma/client";

export function computeScore(
  uom: UoMType,
  targetValue: number | null,
  targetDate: Date | null,
  actualValue: number | null,
  actualDate: Date | null
): ScoreResult {
  let score = 0;

  switch (uom) {
    case "MIN": {
      // Higher is better (e.g. revenue). Score = actual / target
      if (!targetValue || targetValue === 0 || actualValue === null) {
        return { score: 0, percentage: 0, label: "N/A", color: "#9ca3af" };
      }
      score = Math.min(actualValue / targetValue, 1.5);
      break;
    }
    case "MAX": {
      // Lower is better (e.g. TAT, cost). Score = target / actual
      if (!targetValue || actualValue === null || actualValue === 0) {
        return { score: 0, percentage: 0, label: "N/A", color: "#9ca3af" };
      }
      score = Math.min(targetValue / actualValue, 1.5);
      break;
    }
    case "TIMELINE": {
      // On-time or early = full score; late = penalized
      if (!targetDate || !actualDate) {
        return { score: 0, percentage: 0, label: "N/A", color: "#9ca3af" };
      }
      const target = new Date(targetDate).getTime();
      const actual = new Date(actualDate).getTime();
      const daysDiff = (target - actual) / (1000 * 60 * 60 * 24);
      if (daysDiff >= 0) {
        // Completed on time or early
        score = Math.min(1.0 + (daysDiff / 30) * 0.1, 1.5);
      } else {
        // Late — penalize proportionally
        score = Math.max(0, 1.0 + (daysDiff / 30) * 0.2);
      }
      break;
    }
    case "ZERO": {
      // Zero = 100% success; anything else = 0%
      score = actualValue === 0 ? 1.0 : 0;
      break;
    }
    default:
      return { score: 0, percentage: 0, label: "N/A", color: "#9ca3af" };
  }

  const percentage = Math.round(score * 100);
  const label = score >= 1.2 ? "Exceeded" : score >= 1.0 ? "Met" : score >= 0.7 ? "Near" : "Below";
  const color = score >= 1.0 ? "#10b981" : score >= 0.7 ? "#f59e0b" : "#ef4444";

  return { score: parseFloat(score.toFixed(4)), percentage, label, color };
}

export function computeWeightedScore(
  goals: Array<{
    weightage: number;
    achievement?: { score: number | null } | null;
  }>
): number {
  const total = goals.reduce((acc, g) => {
    const score = g.achievement?.score ?? 0;
    return acc + score * (g.weightage / 100);
  }, 0);
  return parseFloat((total * 100).toFixed(2));
}

export function validateWeightage(
  goals: Array<{ weightage: number; id?: string }>,
  excludeId?: string
): { total: number; isValid: boolean; remaining: number; errors: string[] } {
  const filtered = excludeId ? goals.filter((g) => g.id !== excludeId) : goals;
  const total = filtered.reduce((s, g) => s + g.weightage, 0);
  const remaining = parseFloat((100 - total).toFixed(2));
  const errors: string[] = [];

  if (total > 100) errors.push(`Total weightage is ${total.toFixed(2)}% — exceeds 100%`);
  if (filtered.some((g) => g.weightage < 10)) errors.push("Each goal must have at least 10% weightage");
  if (filtered.length > 8) errors.push("Maximum 8 goals allowed per sheet");

  return { total: parseFloat(total.toFixed(2)), isValid: errors.length === 0 && Math.abs(total - 100) < 0.01, remaining, errors };
}