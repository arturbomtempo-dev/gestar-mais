'use client';

import React from 'react';
import { CalendarBody } from './CalendarBody';
import { CalendarHeader } from './CalendarHeader';

export function Calendar() {
    return (
        <div className="w-full border rounded-xl">
            <CalendarHeader />
            <CalendarBody />
        </div>
    );
}
