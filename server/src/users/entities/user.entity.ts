export enum UserRole {
    ADMIN = 'ADMIN',
    NURSE = 'NURSE',
    PATIENT = 'PATIENT',
}

export class User {
    public id: string;

    public name: string;

    public email: string;

    public password: string;

    public role: UserRole;

    public phone?: string;

    public coren?: string;

    public bio?: string;

    public imageUrl?: string;

    public createdAt?: Date;

    public updatedAt?: Date;

    public isPatient(): boolean {
        return this.role === UserRole.PATIENT;
    }

    public isNurse(): boolean {
        return this.role === UserRole.NURSE;
    }

    public isAdmin(): boolean {
        return this.role === UserRole.ADMIN;
    }
}
