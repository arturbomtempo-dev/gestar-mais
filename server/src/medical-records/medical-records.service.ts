import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Roles } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';

@Injectable()
export class MedicalRecordsService {
    constructor(private readonly prisma: PrismaService) {}

    async create(createMedicalRecordDto: CreateMedicalRecordDto, nurseId: string) {
        const { patientId, ...recordData } = createMedicalRecordDto;

        const patient = await this.prisma.user.findUnique({
            where: { id: patientId },
        });

        if (!patient) {
            throw new NotFoundException('Patient not found.');
        }

        if (patient.role !== Roles.PATIENT) {
            throw new BadRequestException('User is not a patient.');
        }

        const nurse = await this.prisma.user.findUnique({
            where: { id: nurseId },
        });

        if (!nurse) {
            throw new NotFoundException('Nurse not found.');
        }

        if (nurse.role !== Roles.NURSE) {
            throw new BadRequestException('User is not a nurse.');
        }

        const existingRecord = await this.prisma.medicalRecord.findUnique({
            where: { patientId },
        });

        if (existingRecord) {
            throw new BadRequestException(
                'Patient already has a medical record. Please update the existing record instead.'
            );
        }

        const medicalRecord = await this.prisma.medicalRecord.create({
            data: {
                ...recordData,
                patientId,
                patientName: patient.name,
                createdById: nurseId,
                createdByName: nurse.name,
                edits: {
                    create: {
                        nurseId: nurseId,
                        nurseName: nurse.name,
                    },
                },
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        cpf: true,
                    },
                },
                edits: {
                    include: {
                        nurse: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    orderBy: {
                        editedAt: 'desc',
                    },
                },
            },
        });

        return medicalRecord;
    }

    async findAll(userId: string, userRole: Roles) {
        if (userRole === Roles.NURSE) {
            return this.prisma.medicalRecord.findMany({
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            cpf: true,
                        },
                    },
                    edits: {
                        include: {
                            nurse: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                        orderBy: {
                            editedAt: 'desc',
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });
        }

        if (userRole === Roles.PATIENT) {
            const record = await this.prisma.medicalRecord.findUnique({
                where: { patientId: userId },
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            cpf: true,
                        },
                    },
                    edits: {
                        include: {
                            nurse: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                        orderBy: {
                            editedAt: 'desc',
                        },
                    },
                },
            });

            return record ? [record] : [];
        }

        throw new ForbiddenException('Access denied');
    }

    async findOne(id: string, userId: string, userRole: Roles) {
        const medicalRecord = await this.prisma.medicalRecord.findUnique({
            where: { id },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        cpf: true,
                        phone: true,
                        birthDate: true,
                        cep: true,
                        street: true,
                        number: true,
                        complement: true,
                        neighborhood: true,
                        city: true,
                    },
                },
                edits: {
                    include: {
                        nurse: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                coren: true,
                            },
                        },
                    },
                    orderBy: {
                        editedAt: 'desc',
                    },
                },
            },
        });

        if (!medicalRecord) {
            throw new NotFoundException('Medical record not found.');
        }

        if (userRole === Roles.PATIENT && medicalRecord.patientId !== userId) {
            throw new ForbiddenException('You can only view your own medical record.');
        }

        return medicalRecord;
    }

    async findByPatientId(patientId: string, userId: string, userRole: Roles) {
        if (userRole === Roles.PATIENT && patientId !== userId) {
            throw new ForbiddenException('You can only view your own medical record.');
        }

        const medicalRecord = await this.prisma.medicalRecord.findUnique({
            where: { patientId },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        cpf: true,
                        phone: true,
                        birthDate: true,
                    },
                },
                edits: {
                    include: {
                        nurse: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                coren: true,
                            },
                        },
                    },
                    orderBy: {
                        editedAt: 'desc',
                    },
                },
            },
        });

        if (!medicalRecord) {
            throw new NotFoundException('Medical record not found for this patient');
        }

        return medicalRecord;
    }

    async update(id: string, updateMedicalRecordDto: UpdateMedicalRecordDto, nurseId: string) {
        const existingRecord = await this.prisma.medicalRecord.findUnique({
            where: { id },
        });

        if (!existingRecord) {
            throw new NotFoundException('Medical record not found');
        }

        const nurse = await this.prisma.user.findUnique({
            where: { id: nurseId },
        });

        if (!nurse || nurse.role !== Roles.NURSE) {
            throw new BadRequestException('Invalid nurse');
        }

        const medicalRecord = await this.prisma.medicalRecord.update({
            where: { id },
            data: {
                ...updateMedicalRecordDto,
                edits: {
                    create: {
                        nurseId: nurseId,
                        nurseName: nurse.name,
                    },
                },
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        cpf: true,
                    },
                },
                edits: {
                    include: {
                        nurse: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                coren: true,
                            },
                        },
                    },
                    orderBy: {
                        editedAt: 'desc',
                    },
                },
            },
        });

        return medicalRecord;
    }

    async findByNurseId(nurseId: string) {
        const nurse = await this.prisma.user.findUnique({
            where: { id: nurseId },
        });

        if (!nurse) {
            throw new NotFoundException('Nurse not found.');
        }

        if (nurse.role !== Roles.NURSE) {
            throw new BadRequestException('User is not a nurse.');
        }

        const medicalRecords = await this.prisma.medicalRecord.findMany({
            where: {
                OR: [
                    { createdById: nurseId },
                    {
                        edits: {
                            some: {
                                nurseId: nurseId,
                            },
                        },
                    },
                ],
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        cpf: true,
                        phone: true,
                        birthDate: true,
                    },
                },
                edits: {
                    include: {
                        nurse: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                coren: true,
                            },
                        },
                    },
                    orderBy: {
                        editedAt: 'desc',
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        return medicalRecords;
    }

    async remove(id: string) {
        const existingRecord = await this.prisma.medicalRecord.findUnique({
            where: { id },
        });

        if (!existingRecord) {
            throw new NotFoundException('Medical record not found.');
        }

        await this.prisma.medicalRecord.delete({
            where: { id },
        });
    }
}
