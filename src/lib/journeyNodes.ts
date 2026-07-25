import { Trip } from "@/types/trip";
import { TripPlan } from "@/types/timeline";
import { formatTime } from "@/lib/dateUtils";
import { computePreparationPlan } from "@/lib/preparationTimeline";

export interface JourneyNode {
  key: string;
  title: string;
  done: boolean;
  meta?: string;
}

/**
 * 把一趟行程拆成一串「出門旅程」節點：每個準備事項、每一站的出門與抵達。
 * StopTimeline、行程列表的進度條、行程詳情的摘要都共用同一份節點清單，
 * 確保「幾個步驟、完成了幾個」在每個畫面看到的數字一致。
 */
export function buildJourneyNodes(trip: Trip, plan: TripPlan, now: Date): JourneyNode[] {
  const orderedStops = [...trip.stops].sort((a, b) => a.order - b.order);
  const firstStopPlan = plan.stopPlans[0];
  const prepPlans = firstStopPlan ? computePreparationPlan(trip.preparationTasks, firstStopPlan.mustLeaveAt, now) : [];

  const nodes: JourneyNode[] = [];

  for (const task of prepPlans) {
    nodes.push({
      key: `prep-${task.taskId}`,
      title: task.name,
      done: task.status === "completed",
      meta: `${formatTime(task.plannedStartAt)}–${formatTime(task.plannedEndAt)}`,
    });
  }

  orderedStops.forEach((stop, index) => {
    const stopPlan = plan.stopPlans[index];
    if (!stopPlan) return;
    nodes.push({
      key: `depart-${stop.id}`,
      title: "出門",
      done: Boolean(stop.actualDepartureTime),
      meta: `${formatTime(stopPlan.mustLeaveAt)} 前`,
    });
    nodes.push({
      key: `arrive-${stop.id}`,
      title: `抵達${stop.name || "未命名地點"}`,
      done: Boolean(stop.actualArrivalTime),
      meta: `${formatTime(stopPlan.targetArrivalAt)}${stopPlan.riskStatus !== "comfortable" ? "・" + stopPlan.statusMessage : ""}`,
    });
  });

  return nodes;
}

/** 完成了幾個步驟／總共幾個步驟，給進度條與「共 N 個步驟」文字使用 */
export function computeJourneyProgress(trip: Trip, plan: TripPlan, now: Date): { completed: number; total: number } {
  const nodes = buildJourneyNodes(trip, plan, now);
  return { completed: nodes.filter((n) => n.done).length, total: nodes.length };
}
