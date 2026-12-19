import {
    calculateEndTime,
    canConfirmAppointment,
    formatDateBR,
    getDayOfWeekEnum,
    getDaysUntilDate,
    isAtLeastDaysAway,
    minutesToTime,
    timeToMinutes,
    translateDayOfWeek,
} from './time.utils';

function daysFromToday(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
}

function utcDateFromToday(days: number): Date {
    const local = daysFromToday(days);
    return new Date(Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()));
}

describe('time utils', () => {
    describe('timeToMinutes', () => {
        it.each([
            ['00:00', 0],
            ['08:30', 510],
            ['23:59', 1439],
        ])('converts %s to %i minutes', (time, minutes) => {
            expect(timeToMinutes(time)).toBe(minutes);
        });
    });

    describe('minutesToTime', () => {
        it.each([
            [0, '00:00'],
            [510, '08:30'],
            [1439, '23:59'],
        ])('converts %i minutes to %s', (minutes, time) => {
            expect(minutesToTime(minutes)).toBe(time);
        });
    });

    describe('calculateEndTime', () => {
        it('adds the duration to the start time', () => {
            expect(calculateEndTime('09:00', 50)).toBe('09:50');
            expect(calculateEndTime('09:45', 90)).toBe('11:15');
        });
    });

    describe('getDayOfWeekEnum', () => {
        it('returns the weekday of a date stored at UTC midnight', () => {
            expect(getDayOfWeekEnum(new Date('2025-01-05T00:00:00.000Z'))).toBe('SUNDAY');
            expect(getDayOfWeekEnum(new Date('2025-01-06T00:00:00.000Z'))).toBe('MONDAY');
            expect(getDayOfWeekEnum(new Date('2025-01-11T00:00:00.000Z'))).toBe('SATURDAY');
        });
    });

    describe('translateDayOfWeek', () => {
        it('translates known days to Portuguese', () => {
            expect(translateDayOfWeek('MONDAY')).toBe('Segunda-feira');
            expect(translateDayOfWeek('SATURDAY')).toBe('Sábado');
        });

        it('returns the original value for unknown days', () => {
            expect(translateDayOfWeek('UNKNOWN')).toBe('UNKNOWN');
        });
    });

    describe('getDaysUntilDate and isAtLeastDaysAway', () => {
        it('counts whole days between today and the target date', () => {
            expect(getDaysUntilDate(daysFromToday(0))).toBe(0);
            expect(getDaysUntilDate(daysFromToday(3))).toBe(3);
            expect(getDaysUntilDate(daysFromToday(-2))).toBe(-2);
        });

        it('checks the minimum distance in days', () => {
            expect(isAtLeastDaysAway(daysFromToday(2), 2)).toBe(true);
            expect(isAtLeastDaysAway(daysFromToday(1), 2)).toBe(false);
        });
    });

    describe('canConfirmAppointment', () => {
        it('allows confirming appointments that have not started', () => {
            expect(canConfirmAppointment(utcDateFromToday(1), '08:00')).toBe(true);
        });

        it('rejects appointments that already started', () => {
            expect(canConfirmAppointment(utcDateFromToday(-1), '23:00')).toBe(false);
        });
    });

    describe('formatDateBR', () => {
        it('formats a date stored at UTC midnight in Portuguese', () => {
            expect(formatDateBR(new Date('2025-03-07T00:00:00.000Z'))).toBe('7 de Março de 2025');
        });
    });
});
