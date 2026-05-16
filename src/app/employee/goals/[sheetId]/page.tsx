"use client";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { WeightageBar } from "@/components/shared/WeightageBar";
import { GoalCard } from "@/components/goals/GoalCard";
import { AddGoalForm } from "@/components/goals/AddGoalForm";
import { useGoalSheet } from "@/hooks/use-goal-sheet";
import { apiClient } from "@/lib/utils/api-client";
import { ArrowLeft, Plus, Send, AlertTriangle, Lock, Target } from "lucide-react";
import type { ThrustArea } from "@prisma/client";
import Link from "next/link";
import { toast } from "sonner";

interface Props { params: { sheetId: string } }

export default function GoalsPage({ params }: Props) {
  const { sheet, loading, refetch, submit } = useGoalSheet(params.sheetId);
  const [thrustAreas, setThrustAreas] = useState<ThrustArea[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiClient.get<ThrustArea[]>("/thrust-areas").then(setThrustAreas).catch(() => {});
  }, []);

  const totalWeightage = sheet?.goals?.reduce((s, g) => s + g.weightage, 0) ?? 0;
  const remaining = parseFloat((100 - totalWeightage).toFixed(2));
  const canEdit = sheet ? ["DRAFT", "RETURNED"].includes(sheet.status) : false;
  const canSubmit = canEdit && Math.abs(totalWeightage - 100) < 0.01 && (sheet?.goals?.length ?? 0) > 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    await submit();
    setSubmitting(false);
  };

  if (loading) return (
    <AppShell>
      <div className="space-y-4">
        {[1,2,3].map(i => <div key={i} className="h-36 bg-gray-100 rounded-2xl animate-pulse" />)}
      </div>
    </AppShell>
  );

  return (
    <AppShell>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/employee/dashboard" className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">My Goal Sheet</h1>
          <p className="text-gray-500 text-sm">{new Date().getFullYear()} Performance Cycle</p>
        </div>
        {sheet && <StatusBadge status={sheet.status} />}
      </div>

      {/* Return reason banner */}
      {sheet?.status === "RETURNED" && sheet.returnReason && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex gap-3">
          <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-800 font-semibold text-sm mb-0.5">Returned by Manager</p>
            <p className="text-amber-700 text-sm">{sheet.returnReason}</p>
          </div>
        </div>
      )}

      {/* Approved banner */}
      {sheet?.status === "APPROVED" && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-5 flex gap-3">
          <Lock size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-green-800 font-semibold text-sm">Goals Approved & Locked</p>
            {sheet.managerNote && <p className="text-green-700 text-sm mt-0.5">{sheet.managerNote}</p>}
          </div>
        </div>
      )}

      {/* Weightage tracker */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900">Weightage Tracker</h2>
          <div className="text-xs text-gray-500">
            {sheet?.goals?.length ?? 0}/8 goals
          </div>
        </div>
        <WeightageBar total={totalWeightage} />
        <div className="flex gap-3 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> Min 10% per goal</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 inline-block" /> Total must = 100%</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> Max 8 goals</span>
        </div>
      </div>

      {/* Goals list */}
      <div className="space-y-3 mb-5">
        {sheet?.goals?.length === 0 && !showAddForm && (
          <div className="text-center py-12 text-gray-400">
            <Target size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No goals added yet</p>
            <p className="text-sm mt-1">Add your first goal below</p>
          </div>
        )}
        {sheet?.goals?.map((goal) => (
          <GoalCard key={goal.id} goal={goal} sheetStatus={sheet.status} canEdit={canEdit} onUpdate={refetch} />
        ))}
      </div>

      {/* Add Goal Form */}
      {showAddForm && sheet && (
        <div className="mb-5">
          <AddGoalForm
            goalSheetId={sheet.id}
            thrustAreas={thrustAreas}
            remainingWeightage={remaining}
            onSuccess={() => { setShowAddForm(false); refetch(); }}
            onCancel={() => setShowAddForm(false)}
          />
        </div>
      )}

      {/* Actions */}
      {canEdit && (
        <div className="flex gap-3">
          {!showAddForm && (sheet?.goals?.length ?? 0) < 8 && remaining > 0 && (
            <button onClick={() => setShowAddForm(true)}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors text-sm font-medium">
              <Plus size={16} /> Add Goal
            </button>
          )}
          <button onClick={handleSubmit} disabled={!canSubmit || submitting}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
              canSubmit ? "bg-[#0D0D0D] text-[#E8FF47] hover:bg-gray-800" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}>
            <Send size={15} />
            {submitting ? "Submitting…" : canSubmit ? "Submit for Approval" : "Complete 100% weightage to submit"}
          </button>
        </div>
      )}
    </AppShell>
  );
}