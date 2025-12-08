'use client';

import React from 'react';
import { CalendarBody } from './calendar-body';
import { CalendarHeader } from './calendar-header';

export function Calendar() {
    return (
        <div className="w-full border rounded-xl">
            <CalendarHeader />
            <CalendarBody />
        </div>
    );
}
