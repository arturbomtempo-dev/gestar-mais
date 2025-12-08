'use client';

import { isSameDay, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import React from 'react';
import { fadeIn } from './animations';

const transition = {
    type: 'spring' as const, // Explicitly cast to match AnimationGeneratorType
    stiffness: 100,
    damping: 10,
};
import { useCalendar } from './calendar-context';
import { AgendaEvents } from './agenda-events';
import { CalendarMonthView } from './calendar-month-view';
import { CalendarDayView } from './calendar-day-view';
import { CalendarWeekView } from './calendar-week-view';
import { CalendarYearView } from './calendar-year-view';

export function CalendarBody() {
    const { view, events } = useCalendar();

    const singleDayEvents = events.filter((event) => {
        const startDate = parseISO(event.startDate);
        const endDate = parseISO(event.endDate);
        return isSameDay(startDate, endDate);
    });

    const multiDayEvents = events.filter((event) => {
        const startDate = parseISO(event.startDate);
        const endDate = parseISO(event.endDate);
        return !isSameDay(startDate, endDate);
    });

    return (
        <div className="w-full h-full overflow-scroll relative">
            <motion.div
                key={view}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={fadeIn}
                transition={transition}
            >
                {view === 'month' && (
                    <CalendarMonthView
                        singleDayEvents={singleDayEvents}
                        multiDayEvents={multiDayEvents}
                    />
                )}
                {view === 'week' && (
                    <CalendarWeekView
                        singleDayEvents={singleDayEvents}
                        multiDayEvents={multiDayEvents}
                    />
                )}
                {view === 'day' && (
                    <CalendarDayView
                        singleDayEvents={singleDayEvents}
                        multiDayEvents={multiDayEvents}
                    />
                )}
                {view === 'year' && (
                    <CalendarYearView
                        singleDayEvents={singleDayEvents}
                        multiDayEvents={multiDayEvents}
                    />
                )}
                {view === 'agenda' && (
                    <motion.div
                        key="agenda"
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        variants={fadeIn}
                        transition={transition}
                    >
                        <AgendaEvents />
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
}
