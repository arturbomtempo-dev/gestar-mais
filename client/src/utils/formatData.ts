export function formatPhone(phone?: string | null): string {
    if (!phone) return '';
    const digits = String(phone).replace(/\D/g, '');

    if (digits.length === 11) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }

    if (digits.length === 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return String(phone);
}

export function formatCEP(cep?: string | null): string {
    if (!cep) return '';
    const digits = String(cep).replace(/\D/g, '');

    if (digits.length === 8) {
        return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    }

    return String(cep);
}
