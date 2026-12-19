import { Roles } from '@prisma/client';

export class User {
    public id: string;

    public name: string;

    public email: string;

    public password: string;

    public role: Roles;

    public phone?: string;

    public coren?: string;

    public bio?: string;

    public imageUrl?: string;

    public createdAt?: Date;

    public updatedAt?: Date;

    public isPatient(): boolean {
        return this.role === Roles.PATIENT;
    }

    public isNurse(): boolean {
        return this.role === Roles.NURSE;
    }

    public isAdmin(): boolean {
        return this.role === Roles.ADMIN;
    }
}
