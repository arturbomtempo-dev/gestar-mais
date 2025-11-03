export function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function calculateEndTime(startTime: string, durationInMinutes: number): string {
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = startMinutes + durationInMinutes;
    return minutesToTime(endMinutes);
}

export function getDayOfWeekEnum(date: Date): string {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

    const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);

    return days[localDate.getDay()];
}

export function translateDayOfWeek(day: string): string {
    const translations: Record<string, string> = {
        SUNDAY: 'Domingo',
        MONDAY: 'Segunda-feira',
        TUESDAY: 'Terça-feira',
        WEDNESDAY: 'Quarta-feira',
        THURSDAY: 'Quinta-feira',
        FRIDAY: 'Sexta-feira',
        SATURDAY: 'Sábado',
    };
    return translations[day] || day;
}

export function getDaysUntilDate(targetDate: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);

    const diffInMs = target.getTime() - today.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    return diffInDays;
}

export function isAtLeastDaysAway(targetDate: Date, minDays: number): boolean {
    return getDaysUntilDate(targetDate) >= minDays;
}

export function canConfirmAppointment(appointmentDate: Date, appointmentTime: string): boolean {
    const now = new Date();

    const localDate = new Date(
        appointmentDate.getTime() + appointmentDate.getTimezoneOffset() * 60000
    );

    const [hours, minutes] = appointmentTime.split(':').map(Number);
    const appointmentDateTime = new Date(localDate);
    appointmentDateTime.setHours(hours, minutes, 0, 0);

    return appointmentDateTime.getTime() > now.getTime();
}

export function formatDateBR(date: Date): string {
    const months = [
        'Janeiro',
        'Fevereiro',
        'Março',
        'Abril',
        'Maio',
        'Junho',
        'Julho',
        'Agosto',
        'Setembro',
        'Outubro',
        'Novembro',
        'Dezembro',
    ];

    const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);

    const day = localDate.getDate();
    const month = months[localDate.getMonth()];
    const year = localDate.getFullYear();

    return `${day} de ${month} de ${year}`;
}
