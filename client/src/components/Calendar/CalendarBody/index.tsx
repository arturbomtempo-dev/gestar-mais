'use client';

import { isSameDay, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import React from 'react';
import { fadeIn } from '../animations';

const transition = {
    type: 'spring' as const,
    stiffness: 100,
    damping: 10,
};
import { useCalendar } from '../CalendarContext';
import { AgendaEvents } from '../AgendaEvents';
import { CalendarMonthView } from '../CalendarMonthView';
import { CalendarDayView } from '../CalendarDayView';
import { CalendarWeekView } from '../CalendarWeekView';
import { CalendarYearView } from '../CalendarYearView';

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
