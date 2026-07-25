"use client";

import Link from "next/link";
import { MapPin, Copy, Trash2 } from "lucide-react";
import { Trip } from "@/types/trip";
import { formatTime } from "@/lib/dateUtils";
import { computeTripPlan } from "@/lib/timeCalculation";
import { computeJourneyProgress } from "@/lib/journeyNodes";

/**
 * 行程列表的一張卡片：抵達時間、地點、共幾個步驟，
 * 今天的行程再加一條完成進度條，一眼看出走到哪裡了。
 */
export function TripCard({
  trip,
  onDelete,
  onDuplicate,
}: {
  trip: Trip;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const now = new Date();
  const plan = trip.stops.length > 0 ? computeTripPlan(trip, now) : null;
  const firstStop = [...trip.stops].sort((a, b) => a.order - b.order)[0];
  const progress = plan ? computeJourneyProgress(trip, plan, now) : null;
  const showProgress = Boolean(progress && progress.completed > 0 && progress.completed < progress.total);

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white p-4 shadow-soft">
      <Link href={`/trips/${trip.id}`} className="flex items-start gap-3">
        {firstStop && (
          <p className="mt-0.5 w-12 shrink-0 text-sm font-medium tabular-nums text-ink-700">
            {formatTime(new Date(firstStop.targetArrivalTime))}
          </p>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-base font-medium text-ink-800">{trip.title || "未命名行程"}</p>
            {trip.stops.length > 0 && (
              <span className="shrink-0 rounded-full bg-cream-200 px-2 py-0.5 text-xs text-ink-500">
                {trip.stops.length} 個停靠點
              </span>
            )}
          </div>
          {firstStop && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-400">
              <MapPin size={12} className="shrink-0" />
              {firstStop.address || firstStop.name || "未命名地點"}
            </p>
          )}
          {showProgress && progress && (
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-aqua-500 transition-all"
                style={{ width: `${(progress.completed / progress.total) * 100}%` }}
              />
            </div>
          )}
        </div>
      </Link>

      <div className="mt-2.5 flex gap-4 pl-[60px]">
        <button
          onClick={onDuplicate}
          className="flex items-center gap-1 text-xs text-ink-400 transition-colors hover:text-ink-600"
        >
          <Copy size={13} />
          複製
        </button>
        <button
          onClick={onDelete}
          className="flex items-center gap-1 text-xs text-ink-400 transition-colors hover:text-risk-500"
        >
          <Trash2 size={13} />
          刪除
        </button>
      </div>
    </div>
  );
}
