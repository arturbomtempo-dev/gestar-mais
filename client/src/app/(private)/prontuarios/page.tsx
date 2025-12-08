'use client';

import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { FileText, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import MedicalRecordModal from './_components/MedicalRecordModal';
import MedicalRecordAccordion from './_components/MedicalRecordAccordion';
import { asAxiosError } from '@/types/axios-error';

interface Appointment {
    id: string;
    patientId: string;
    nurseId: string;
    status: string;
}

interface AppointmentsResponse {
    total: number;
    appointments: Appointment[];
}

interface MedicalRecord {
    id: string;
    patientId: string;
    patientName: string;
    createdById: string;
    createdByName: string;
    createdAt: string;
    updatedAt: string;
    chiefComplaint: string;
    historyOfPresentIllness: string;
    pastMedicalHistory: string;
    familyHistory: string;
    psychobiologicalNeeds: string;
    socialNeeds: string;
    spiritualNeeds: string;
    bloodPressure: string;
    heartRate: string;
    temperature: string;
    respiratoryRate: string;
    iron: string;
    physicalExamDescription: string;
    completeBloodCount: string;
    anthropometricMeasurements: string;
    rapidTests: string;
    diagnoses: string;
    expectedResults: string;
    nursingInterventions: string;
    evolution: string;
    patient: {
        id: string;
        name: string;
        email: string;
        cpf: string;
    };
    edits: Array<{
        id: string;
        medicalRecordId: string;
        nurseId: string;
        nurseName: string;
        editedAt: string;
        nurse: {
            id: string;
            name: string;
            email: string;
        };
    }>;
}

export default function ProntuariosPage() {
    const { user } = useAuth();
    const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [totalPatientsAttended, setTotalPatientsAttended] = useState(0);

    const isNurse = user?.role === 'NURSE';
    const isPatient = user?.role === 'PATIENT';

    const fetchMedicalRecords = useCallback(async () => {
        if (!user?.sub) return;

        try {
            setLoading(true);
            setError(null);

            if (isNurse) {
                // Lógica para enfermeira - busca todas as pacientes que ela atendeu
                const appointmentsResponse = await api.get<AppointmentsResponse>(
                    `/appointments/nurse/${user.sub}`
                );
                const appointments = appointmentsResponse.data.appointments;

                const uniquePatientIds = [...new Set(appointments.map((apt) => apt.patientId))];
                setTotalPatientsAttended(uniquePatientIds.length);

                const recordsResponse = await api.get<MedicalRecord[]>('/medical-records');
                const allRecords = recordsResponse.data;

                const filteredRecords = allRecords.filter((record) =>
                    uniquePatientIds.includes(record.patientId)
                );

                setMedicalRecords(filteredRecords);
            } else if (isPatient) {
                // Lógica para paciente - busca apenas seu próprio prontuário
                try {
                    const recordResponse = await api.get<MedicalRecord>(
                        `/medical-records/patient/${user.sub}`
                    );
                    setMedicalRecords([recordResponse.data]);
                } catch (error) {
                    const err = asAxiosError(error);
                    if (err.response?.status === 404) {
                        // Paciente não tem prontuário ainda
                        setMedicalRecords([]);
                    } else {
                        throw err;
                    }
                }
            }
        } catch (err) {
            console.error('Erro ao buscar prontuários:', err);
            setError('Erro ao carregar prontuários');
        } finally {
            setLoading(false);
        }
    }, [user?.sub, isNurse, isPatient]);

    useEffect(() => {
        fetchMedicalRecords();
    }, [user?.sub, isNurse, isPatient, fetchMedicalRecords]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <Loader2 className="text-primary mx-auto mb-4 h-8 w-8 animate-spin" />
                    <p className="text-gray-600">Carregando prontuários...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                        <FileText className="h-6 w-6 text-red-600" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-red-900">Erro ao carregar</h3>
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            </div>
        );
    }

    const getEmptyStateMessage = () => {
        if (isPatient) {
            return {
                title: 'Você ainda não possui prontuário',
                description:
                    'Seu prontuário será criado após sua primeira consulta com uma enfermeira',
            };
        }

        if (totalPatientsAttended === 0) {
            return {
                title: 'Você ainda não atendeu nenhuma paciente',
                description:
                    'Assim que você realizar consultas, os prontuários das suas pacientes aparecerão aqui',
            };
        }
        return {
            title: 'Suas pacientes ainda não possuem prontuários',
            description:
                'Crie um prontuário para registrar informações médicas das pacientes que você atendeu',
        };
    };

    const getPageTitle = () => {
        if (isPatient) {
            return 'Meu Prontuário';
        }
        return 'Prontuários';
    };

    const getPageDescription = () => {
        if (isPatient) {
            return 'Visualize e exporte seu prontuário médico';
        }
        return 'Gerencie e exporte prontuários das consultas';
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{getPageTitle()}</h1>
                    <p className="mt-2 text-gray-600">{getPageDescription()}</p>
                </div>
                {isNurse && <MedicalRecordModal onSuccess={fetchMedicalRecords} />}
            </div>

            {!medicalRecords || medicalRecords.length === 0 ? (
                <div className="py-12 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                        <FileText className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="mb-2 text-lg font-medium text-gray-900">
                        {getEmptyStateMessage().title}
                    </h3>
                    <p className="mb-6 text-gray-600">{getEmptyStateMessage().description}</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {medicalRecords.map((record) => (
                        <MedicalRecordAccordion
                            key={record.id}
                            record={record}
                            onSuccess={fetchMedicalRecords}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
