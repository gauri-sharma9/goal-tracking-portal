import type { 
  User, Goal, GoalSheet, Achievement, CheckIn, 
  Cycle, ThrustArea, AuditLog, Notification,
  Role, UoMType, SheetStatus, GoalStatus, CyclePhase
} from "@prisma/client";

// Re-export prisma types
export type { Role, UoMType, SheetStatus, GoalStatus, CyclePhase };

// ─── Extended types with relations ───────────────────────────
export type UserPublic = Omit<User, "passwordHash"> & {
  department?: { id: string; name: string } | null;
  manager?: { id: string; name: string; email: string } | null;
};

export type GoalWithRelations = Goal & {
  thrustArea?: ThrustArea | null;
  achievements?: Achievement[];
  sharedFrom?: { id: string; title: string } | null;
};

export type GoalSheetWithRelations = GoalSheet & {
  employee: UserPublic;
  manager?: UserPublic | null;
  goals: GoalWithRelations[];
  checkins?: CheckIn[];
  totalWeightage?: number;
  goalCount?: number;
};

export type AchievementWithGoal = Achievement & {
  goal: GoalWithRelations;
};

export type CheckInWithRelations = CheckIn & {
  cycle: Cycle;
  manager: UserPublic;
  goalSheet: GoalSheetWithRelations;
};

// ─── API Response wrapper ─────────────────────────────────────
export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  errors?: { field?: string; message: string }[];
};

// ─── Weightage validation ─────────────────────────────────────
export type WeightageValidation = {
  total: number;
  count: number;
  remaining: number;
  isValid: boolean;
  errors: string[];
};

// ─── Score computation ────────────────────────────────────────
export type ScoreResult = {
  score: number;        // 0.0 – 1.5 raw
  percentage: number;   // 0 – 150%
  label: string;        // "Exceeded" | "Met" | "Below" | "N/A"
  color: string;
};

// ─── Dashboard stats ──────────────────────────────────────────
export type DashboardStats = {
  totalEmployees: number;
  sheetsSubmitted: number;
  sheetsApproved: number;
  sheetsDraft: number;
  submissionRate: number;
  approvalRate: number;
  activeCycle: Cycle | null;
};

// ─── Form types ───────────────────────────────────────────────
export type LoginForm = {
  email: string;
  password: string;
};

export type GoalForm = {
  title: string;
  description?: string;
  thrustAreaId: string;
  uom: UoMType;
  targetValue?: number;
  targetDate?: string;
  weightage: number;
};

export type AchievementForm = {
  actualValue?: number;
  actualDate?: string;
  status: GoalStatus;
  remarks?: string;
};

// ─── Session ──────────────────────────────────────────────────
export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  employeeId?: string | null;
  designation?: string | null;
  managerId?: string | null;
  departmentId?: string | null;
};

export type JWTPayload = {
  userId: string;
  role: Role;
  iat?: number;
  exp?: number;
};