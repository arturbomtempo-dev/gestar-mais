import React from 'react';
import { CalendarBody } from './calendar-body';
import { CalendarProvider } from './calendar-context';
import { CalendarHeader } from './calendar-header';
import { getEvents, getUsers } from './requests';

async function getCalendarData() {
    return {
        events: await getEvents(),
        users: await getUsers(),
    };
}

export async function Calendar() {
    const { events, users } = await getCalendarData();

    return (
        <CalendarProvider events={events} users={users} view="month">
            <div className="w-full border rounded-xl">
                <CalendarHeader />
                <CalendarBody />
            </div>
        </CalendarProvider>
    );
}
