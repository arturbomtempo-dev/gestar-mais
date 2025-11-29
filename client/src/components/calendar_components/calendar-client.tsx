'use client';

import React from 'react';
import { CalendarBody } from './calendar-body';
import { CalendarHeader } from './calendar-header';
import { useCalendar } from './calendar-context';

export function Calendar() {
    const { events } = useCalendar();

    return (
        <div className="w-full border rounded-xl">
            <CalendarHeader />
            <CalendarBody />
        </div>
    );
}
