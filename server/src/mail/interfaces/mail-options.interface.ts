export interface PasswordResetMailOptions {
    email: string;
    name: string;
    token: string;
}

export interface WelcomeMailOptions {
    email: string;
    name: string;
    role: string;
    userEmail: string;
}

export interface AppointmentMailOptions {
    email: string;
    patientName: string;
    nurseName: string;
    serviceName: string;
    date: string;
    time: string;
}

export interface AppointmentCancellationMailOptions {
    email: string;
    patientName: string;
    nurseName: string;
    serviceName: string;
    date: string;
    time: string;
    reason?: string;
}

export interface AppointmentUpdateMailOptions {
    email: string;
    patientName: string;
    nurseName: string;
    serviceName: string;
    date: string;
    time: string;
    changes: {
        date?: { old: string; new: string };
        time?: { old: string; new: string };
        service?: { old: string; new: string };
        observation?: { old: string; new: string };
    };
    updatedBy: 'patient' | 'nurse' | 'admin';
}

export interface AppointmentRatingRequestMailOptions {
    email: string;
    patientName: string;
    nurseName: string;
    serviceName: string;
    date: string;
    time: string;
    appointmentId: string;
}
