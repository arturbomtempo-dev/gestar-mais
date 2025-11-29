export function parseUTCDateAsLocal(utcDate: string | Date): Date {
    const date = typeof utcDate === 'string' ? new Date(utcDate) : utcDate;

    const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);

    return localDate;
}

export function formatDateBR(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
}

export function formatTimeBR(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
}

export function formatDateTimeBR(date: Date): string {
    return `${formatDateBR(date)} às ${formatTimeBR(date)}`;
}
