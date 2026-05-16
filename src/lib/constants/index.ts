export const CYCLE_LABELS: Record<string, string> = {
  GOAL_SETTING: "Goal Setting",
  Q1: "Q1 Check-in",
  Q2: "Q2 Check-in",
  Q3: "Q3 Check-in",
  Q4: "Annual Review",
};

export const SHEET_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  APPROVED: "Approved",
  RETURNED: "Returned for Rework",
};

export const GOAL_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Not Started",
  ON_TRACK: "On Track",
  AT_RISK: "At Risk",
  COMPLETED: "Completed",
};

export const UOM_LABELS: Record<string, string> = {
  MIN: "Numeric (Higher = Better)",
  MAX: "Numeric (Lower = Better)",
  TIMELINE: "Date / Timeline",
  ZERO: "Zero-Based",
};

export const UOM_DESCRIPTIONS: Record<string, string> = {
  MIN: "e.g. Revenue, Units Sold — achievement above target earns more",
  MAX: "e.g. TAT, Cost, Defects — lower actual value than target earns more",
  TIMELINE: "e.g. Project delivery — scored on whether deadline was met",
  ZERO: "e.g. Safety incidents — zero actual = full score",
};

export const ROLE_COLORS: Record<string, string> = {
  EMPLOYEE: "#7BA98B",
  MANAGER: "#8A9BB8",
  ADMIN: "#C96443",
};

export const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  DRAFT:     { bg: "#f3f4f6", text: "#6b7280", border: "#e5e7eb" },
  SUBMITTED: { bg: "#eff6ff", text: "#2563eb", border: "#bfdbfe" },
  APPROVED:  { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0" },
  RETURNED:  { bg: "#fffbeb", text: "#d97706", border: "#fde68a" },
  NOT_STARTED: { bg: "#f9fafb", text: "#6b7280", border: "#e5e7eb" },
  ON_TRACK:  { bg: "#ecfdf5", text: "#059669", border: "#a7f3d0" },
  AT_RISK:   { bg: "#fffbeb", text: "#d97706", border: "#fde68a" },
  COMPLETED: { bg: "#f0fdf4", text: "#16a34a", border: "#bbf7d0" },
};

export const MAX_GOALS = 8;
export const MIN_WEIGHTAGE = 10;
export const MAX_WEIGHTAGE = 100;
export const CURRENT_YEAR = new Date().getFullYear();