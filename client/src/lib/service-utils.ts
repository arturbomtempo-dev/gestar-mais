export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${minutes}min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
        return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}min`;
}

export function formatModality(modality: string): string {
    const modalityMap: Record<string, string> = {
        PRESENCIAL: 'Presencial',
        ONLINE: 'Online',
        HIBRIDO: 'Híbrido',
    };

    return modalityMap[modality] || modality;
}
