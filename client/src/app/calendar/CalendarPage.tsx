import React, { Suspense } from "react";
import { Calendar } from "@/components/calendar_components/calendar";
import { CalendarSkeleton } from "@/components/calendar_components/calendar-skeleton";
export default function CalendarPage() {
  return (
    <Suspense fallback={<CalendarSkeleton />}>
      <Calendar />
    </Suspense>
  );
}
