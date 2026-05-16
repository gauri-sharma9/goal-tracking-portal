"use client";
import { useEffect, useState } from "react";

interface Props {
  total: number;
  animated?: boolean;
}

export function WeightageBar({ total, animated = true }: Props) {
  const [width, setWidth] = useState(0);
  
  useEffect(() => {
    if (animated) {
      const t = setTimeout(() => setWidth(Math.min(total, 100)), 100);
      return () => clearTimeout(t);
    }
    setWidth(Math.min(total, 100));
  }, [total, animated]);

  const isOver = total > 100;
  const isExact = Math.abs(total - 100) < 0.01;
  const color = isOver ? "#ef4444" : isExact ? "#10b981" : "#f59e0b";
  const remaining = parseFloat((100 - total).toFixed(2));

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-medium">
        <span style={{ color }} className="font-semibold">
          {total.toFixed(1)}% used
        </span>
        <span className="text-gray-400">
          {isExact ? "✓ Valid" : isOver ? `${Math.abs(remaining).toFixed(1)}% over` : `${remaining.toFixed(1)}% remaining`}
        </span>
      </div>
      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}