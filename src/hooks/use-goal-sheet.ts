"use client";
import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/lib/utils/api-client";
import type { GoalSheetWithRelations } from "@/types";
import { toast } from "sonner";

export function useGoalSheet(sheetId: string | null) {
  const [sheet, setSheet] = useState<GoalSheetWithRelations | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!sheetId) return;
    setLoading(true);
    try {
      const data = await apiClient.get<GoalSheetWithRelations>(`/goal-sheets/${sheetId}`);
      setSheet(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [sheetId]);

  useEffect(() => { fetch(); }, [fetch]);

  const submit = async () => {
    if (!sheetId) return;
    try {
      await apiClient.patch(`/goal-sheets/${sheetId}/submit`);
      toast.success("Sheet submitted for approval!");
      fetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Submit failed"); }
  };

  const approve = async (managerNote?: string) => {
    if (!sheetId) return;
    try {
      await apiClient.patch(`/goal-sheets/${sheetId}/approve`, { managerNote });
      toast.success("Sheet approved and goals locked!");
      fetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Approve failed"); }
  };

  const returnSheet = async (reason: string) => {
    if (!sheetId) return;
    try {
      await apiClient.patch(`/goal-sheets/${sheetId}/return`, { reason });
      toast.success("Sheet returned for rework");
      fetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Return failed"); }
  };

  return { sheet, loading, error, refetch: fetch, submit, approve, returnSheet };
}