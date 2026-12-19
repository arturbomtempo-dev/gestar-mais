import { Appointment, Prisma, Service, User } from '@prisma/client';

export function buildUser(overrides: Partial<User> = {}): User {
    return {
        id: 'user-id',
        name: 'Maria Silva',
        cpf: '12345678900',
        email: 'maria@example.com',
        phone: '31999999999',
        cep: '30140000',
        street: 'Rua das Flores',
        number: '100',
        complement: null,
        neighborhood: 'Centro',
        city: 'Belo Horizonte',
        password: 'hashed-password',
        coren: null,
        birthDate: null,
        role: 'PATIENT',
        status: 'APPROVED',
        imageUrl: null,
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2025-01-01T00:00:00.000Z'),
        bio: null,
        ...overrides,
    };
}

export function buildAppointment(overrides: Partial<Appointment> = {}): Appointment {
    return {
        id: 'appointment-id',
        nurseId: 'nurse-id',
        patientId: 'patient-id',
        serviceId: 'service-id',
        date: new Date('2099-01-05T00:00:00.000Z'),
        startTime: '09:00',
        endTime: '10:00',
        status: 'SCHEDULED',
        observation: null,
        cancellationReason: null,
        reminderEmailSent: false,
        paymentConfirmed: false,
        isFollowUp: false,
        originAppointmentId: null,
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2025-01-01T00:00:00.000Z'),
        ...overrides,
    };
}

export function buildService(overrides: Partial<Service> = {}): Service {
    return {
        id: 'service-id',
        title: 'Consulta pré-natal',
        description: 'Acompanhamento da gestação',
        value: new Prisma.Decimal(150),
        modality: 'IN_PERSON',
        duration: 60,
        active: true,
        prerequisite: null,
        imageUrl: null,
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2025-01-01T00:00:00.000Z'),
        ...overrides,
    };
}

export function formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function localDateFromToday(days: number, months = 0): string {
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    date.setDate(date.getDate() + days);
    return formatLocalDate(date);
}
