'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { AlertCircle, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Patient {
    id: string;
    name: string;
}

interface MedicalRecordModalProps {
    onSuccess?: () => void;
}

interface FormData {
    patientId: string;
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
}

interface FormErrors {
    [key: string]: string | undefined;
}

const addSuffixIfNeeded = (value: string, suffix: string): string => {
    if (!value.trim()) return value;

    const cleanValue = value
        .replace(new RegExp(suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '')
        .trim();
    return cleanValue ? `${cleanValue} ${suffix}` : value;
};

const removeSuffix = (value: string, suffix: string): string => {
    return value
        .replace(new RegExp(suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '')
        .trim();
};

export default function MedicalRecordModal({ onSuccess }: MedicalRecordModalProps) {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingPatients, setLoadingPatients] = useState(false);
    const [patientsWithoutRecords, setPatientsWithoutRecords] = useState<Patient[]>([]);
    const [nurseName, setNurseName] = useState('');

    const [formData, setFormData] = useState<FormData>({
        patientId: '',
        chiefComplaint: '',
        historyOfPresentIllness: '',
        pastMedicalHistory: '',
        familyHistory: '',
        psychobiologicalNeeds: '',
        socialNeeds: '',
        spiritualNeeds: '',
        bloodPressure: '',
        heartRate: '',
        temperature: '',
        respiratoryRate: '',
        iron: '',
        physicalExamDescription: '',
        completeBloodCount: '',
        anthropometricMeasurements: '',
        rapidTests: '',
        diagnoses: '',
        expectedResults: '',
        nursingInterventions: '',
        evolution: '',
    });

    const [errors, setErrors] = useState<FormErrors>({});

    const resetForm = () => {
        setFormData({
            patientId: '',
            chiefComplaint: '',
            historyOfPresentIllness: '',
            pastMedicalHistory: '',
            familyHistory: '',
            psychobiologicalNeeds: '',
            socialNeeds: '',
            spiritualNeeds: '',
            bloodPressure: '',
            heartRate: '',
            temperature: '',
            respiratoryRate: '',
            iron: '',
            physicalExamDescription: '',
            completeBloodCount: '',
            anthropometricMeasurements: '',
            rapidTests: '',
            diagnoses: '',
            expectedResults: '',
            nursingInterventions: '',
            evolution: '',
        });
        setErrors({});
    };

    const fetchNurseName = useCallback(async () => {
        if (!user?.sub) return;
        try {
            const response = await api.get(`/users/${user.sub}`);
            setNurseName(response.data.name);
        } catch (error) {
            console.error('Erro ao buscar nome da enfermeira:', error);
        }
    }, [user?.sub]);

    const fetchPatientsWithoutRecords = useCallback(async () => {
        if (!user?.sub) return;

        try {
            setLoadingPatients(true);

            const appointmentsResponse = await api.get<{
                total: number;
                appointments: Array<{ patientId: string }>;
            }>(`/appointments/nurse/${user.sub}`);

            const appointments = appointmentsResponse.data.appointments;

            const uniquePatientIds = [...new Set(appointments.map((apt) => apt.patientId))];

            const patientsPromises = uniquePatientIds.map((id) =>
                api.get<{ id: string; name: string }>(`/users/${id}`).catch((err) => {
                    console.error(`Erro ao buscar paciente ${id}:`, err);
                    return null;
                })
            );
            const patientsResponses = await Promise.all(patientsPromises);
            const uniquePatients = patientsResponses
                .filter((res) => res !== null)
                .map((res) => res!.data);

            const recordsResponse = await api.get<Array<{ patientId: string }>>('/medical-records');
            const existingRecords = recordsResponse.data;

            const patientIdsWithRecords = new Set(
                existingRecords.map((record) => record.patientId)
            );

            const patientsWithout = uniquePatients.filter(
                (patient) => !patientIdsWithRecords.has(patient.id)
            );

            setPatientsWithoutRecords(patientsWithout);
        } catch (error) {
            console.error('Erro ao buscar pacientes:', error);
        } finally {
            setLoadingPatients(false);
        }
    }, [user?.sub]);
    useEffect(() => {
        if (open) {
            fetchPatientsWithoutRecords();
            fetchNurseName();
        } else {
            resetForm();
        }
    }, [open, fetchPatientsWithoutRecords, fetchNurseName]);

    const handleInputChange = (field: keyof FormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    const handleVitalSignBlur = (field: keyof FormData, suffix: string) => {
        const value = formData[field];
        if (value && typeof value === 'string') {
            const formattedValue = addSuffixIfNeeded(value, suffix);
            if (formattedValue !== value) {
                setFormData((prev) => ({ ...prev, [field]: formattedValue }));
            }
        }
    };

    const handleVitalSignFocus = (field: keyof FormData, suffix: string) => {
        const value = formData[field];
        if (value && typeof value === 'string') {
            const cleanValue = removeSuffix(value, suffix);
            if (cleanValue !== value) {
                setFormData((prev) => ({ ...prev, [field]: cleanValue }));
            }
        }
    };

    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.patientId) newErrors.patientId = 'Selecione uma paciente';
        if (!formData.chiefComplaint.trim())
            newErrors.chiefComplaint = 'Queixa principal é obrigatória';
        if (!formData.historyOfPresentIllness.trim())
            newErrors.historyOfPresentIllness = 'História da doença atual é obrigatória';
        if (!formData.pastMedicalHistory.trim())
            newErrors.pastMedicalHistory = 'História pregressa é obrigatória';
        if (!formData.familyHistory.trim())
            newErrors.familyHistory = 'História familiar é obrigatória';
        if (!formData.psychobiologicalNeeds.trim())
            newErrors.psychobiologicalNeeds = 'Necessidades psicobiológicas são obrigatórias';
        if (!formData.socialNeeds.trim())
            newErrors.socialNeeds = 'Necessidades sociais são obrigatórias';
        if (!formData.spiritualNeeds.trim())
            newErrors.spiritualNeeds = 'Necessidades espirituais são obrigatórias';
        if (!formData.bloodPressure.trim())
            newErrors.bloodPressure = 'Pressão arterial é obrigatória';
        if (!formData.heartRate.trim()) newErrors.heartRate = 'Frequência cardíaca é obrigatória';
        if (!formData.temperature.trim()) newErrors.temperature = 'Temperatura é obrigatória';
        if (!formData.respiratoryRate.trim())
            newErrors.respiratoryRate = 'Frequência respiratória é obrigatória';
        if (!formData.iron.trim()) newErrors.iron = 'Ferro é obrigatório';
        if (!formData.physicalExamDescription.trim())
            newErrors.physicalExamDescription = 'Descrição do exame físico é obrigatória';
        if (!formData.completeBloodCount.trim())
            newErrors.completeBloodCount = 'Dados do hemograma são obrigatórios';
        if (!formData.anthropometricMeasurements.trim())
            newErrors.anthropometricMeasurements = 'Medidas antropométricas são obrigatórias';
        if (!formData.rapidTests.trim()) newErrors.rapidTests = 'Testes rápidos são obrigatórios';
        if (!formData.diagnoses.trim()) newErrors.diagnoses = 'Diagnósticos são obrigatórios';
        if (!formData.expectedResults.trim())
            newErrors.expectedResults = 'Resultados esperados são obrigatórios';
        if (!formData.nursingInterventions.trim())
            newErrors.nursingInterventions = 'Intervenções de enfermagem são obrigatórias';
        if (!formData.evolution.trim()) newErrors.evolution = 'Evolução é obrigatória';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) {
            toast.error('Por favor, preencha todos os campos obrigatórios');
            return;
        }

        setIsLoading(true);

        try {
            await api.post('/medical-records', {
                patientId: formData.patientId,
                chiefComplaint: formData.chiefComplaint.trim(),
                historyOfPresentIllness: formData.historyOfPresentIllness.trim(),
                pastMedicalHistory: formData.pastMedicalHistory.trim(),
                familyHistory: formData.familyHistory.trim(),
                psychobiologicalNeeds: formData.psychobiologicalNeeds.trim(),
                socialNeeds: formData.socialNeeds.trim(),
                spiritualNeeds: formData.spiritualNeeds.trim(),
                bloodPressure: formData.bloodPressure.trim(),
                heartRate: formData.heartRate.trim(),
                temperature: formData.temperature.trim(),
                respiratoryRate: formData.respiratoryRate.trim(),
                iron: formData.iron.trim(),
                physicalExamDescription: formData.physicalExamDescription.trim(),
                completeBloodCount: formData.completeBloodCount.trim(),
                anthropometricMeasurements: formData.anthropometricMeasurements.trim(),
                rapidTests: formData.rapidTests.trim(),
                diagnoses: formData.diagnoses.trim(),
                expectedResults: formData.expectedResults.trim(),
                nursingInterventions: formData.nursingInterventions.trim(),
                evolution: formData.evolution.trim(),
            });

            toast.success('Prontuário criado com sucesso!');
            setOpen(false);
            onSuccess?.();
        } catch (error) {
            console.error('Erro ao criar prontuário:', error);
            const err = asAxiosError(error);
            toast.error(err.response?.data?.message || 'Erro ao criar prontuário');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Novo Prontuário
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
                <DialogHeader>
                    <DialogTitle>Criar Novo Prontuário</DialogTitle>
                    <DialogDescription>
                        Preencha todos os campos para criar o prontuário da paciente.
                    </DialogDescription>
                </DialogHeader>

                {loadingPatients ? (
                    <div className="py-8 text-center">
                        <p className="text-sm text-gray-600">Carregando pacientes...</p>
                    </div>
                ) : patientsWithoutRecords.length === 0 ? (
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="mt-0.5 h-5 w-5 text-blue-600" />
                            <div>
                                <h3 className="mb-1 font-semibold text-blue-900">
                                    Todas as pacientes já possuem prontuário
                                </h3>
                                <p className="text-sm text-blue-700">
                                    Você só pode editar os prontuários existentes. Para gerenciar os
                                    prontuários das suas pacientes, acesse a lista principal.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Paciente e Enfermeira */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="patient">
                                    Paciente <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={formData.patientId}
                                    onValueChange={(value) => handleInputChange('patientId', value)}
                                >
                                    <SelectTrigger
                                        id="patient"
                                        className={errors.patientId ? 'border-red-500' : ''}
                                    >
                                        <SelectValue placeholder="Selecione uma paciente" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {patientsWithoutRecords.map((patient) => (
                                            <SelectItem key={patient.id} value={patient.id}>
                                                {patient.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.patientId && (
                                    <p className="text-sm text-red-500">{errors.patientId}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nurse">Enfermeira</Label>
                                <Input
                                    id="nurse"
                                    value={nurseName}
                                    disabled
                                    className="bg-gray-50"
                                />
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <h3 className="text-lg font-semibold text-gray-900">Anamnese</h3>

                            <div className="space-y-2">
                                <Label htmlFor="chiefComplaint">
                                    Queixa Principal <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="chiefComplaint"
                                    value={formData.chiefComplaint}
                                    onChange={(e) =>
                                        handleInputChange('chiefComplaint', e.target.value)
                                    }
                                    placeholder="Descreva a queixa principal da paciente"
                                    rows={3}
                                    className={`resize-none ${errors.chiefComplaint ? 'border-red-500' : ''}`}
                                />
                                {errors.chiefComplaint && (
                                    <p className="text-sm text-red-500">{errors.chiefComplaint}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="historyOfPresentIllness">
                                    História da Doença Atual <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="historyOfPresentIllness"
                                    value={formData.historyOfPresentIllness}
                                    onChange={(e) =>
                                        handleInputChange('historyOfPresentIllness', e.target.value)
                                    }
                                    placeholder="Descreva a história da doença atual"
                                    rows={3}
                                    className={`resize-none ${errors.historyOfPresentIllness ? 'border-red-500' : ''}`}
                                />
                                {errors.historyOfPresentIllness && (
                                    <p className="text-sm text-red-500">
                                        {errors.historyOfPresentIllness}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pastMedicalHistory">
                                    História Pregressa <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="pastMedicalHistory"
                                    value={formData.pastMedicalHistory}
                                    onChange={(e) =>
                                        handleInputChange('pastMedicalHistory', e.target.value)
                                    }
                                    placeholder="Descreva a história pregressa"
                                    rows={3}
                                    className={`resize-none ${errors.pastMedicalHistory ? 'border-red-500' : ''}`}
                                />
                                {errors.pastMedicalHistory && (
                                    <p className="text-sm text-red-500">
                                        {errors.pastMedicalHistory}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="familyHistory">
                                    História Familiar <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="familyHistory"
                                    value={formData.familyHistory}
                                    onChange={(e) =>
                                        handleInputChange('familyHistory', e.target.value)
                                    }
                                    placeholder="Descreva a história familiar"
                                    rows={3}
                                    className={`resize-none ${errors.familyHistory ? 'border-red-500' : ''}`}
                                />
                                {errors.familyHistory && (
                                    <p className="text-sm text-red-500">{errors.familyHistory}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="psychobiologicalNeeds">
                                    Necessidades Psicobiológicas{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="psychobiologicalNeeds"
                                    value={formData.psychobiologicalNeeds}
                                    onChange={(e) =>
                                        handleInputChange('psychobiologicalNeeds', e.target.value)
                                    }
                                    placeholder="Descreva as necessidades psicobiológicas"
                                    rows={3}
                                    className={`resize-none ${errors.psychobiologicalNeeds ? 'border-red-500' : ''}`}
                                />
                                {errors.psychobiologicalNeeds && (
                                    <p className="text-sm text-red-500">
                                        {errors.psychobiologicalNeeds}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="socialNeeds">
                                    Necessidades Sociais <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="socialNeeds"
                                    value={formData.socialNeeds}
                                    onChange={(e) =>
                                        handleInputChange('socialNeeds', e.target.value)
                                    }
                                    placeholder="Descreva as necessidades sociais"
                                    rows={3}
                                    className={`resize-none ${errors.socialNeeds ? 'border-red-500' : ''}`}
                                />
                                {errors.socialNeeds && (
                                    <p className="text-sm text-red-500">{errors.socialNeeds}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="spiritualNeeds">
                                    Necessidades Espirituais <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="spiritualNeeds"
                                    value={formData.spiritualNeeds}
                                    onChange={(e) =>
                                        handleInputChange('spiritualNeeds', e.target.value)
                                    }
                                    placeholder="Descreva as necessidades espirituais"
                                    rows={3}
                                    className={`resize-none ${errors.spiritualNeeds ? 'border-red-500' : ''}`}
                                />
                                {errors.spiritualNeeds && (
                                    <p className="text-sm text-red-500">{errors.spiritualNeeds}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <h3 className="text-lg font-semibold text-gray-900">Exame Físico</h3>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="bloodPressure">
                                        Pressão Arterial <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="bloodPressure"
                                        value={formData.bloodPressure}
                                        onChange={(e) =>
                                            handleInputChange('bloodPressure', e.target.value)
                                        }
                                        onBlur={() => handleVitalSignBlur('bloodPressure', 'mmHg')}
                                        onFocus={() =>
                                            handleVitalSignFocus('bloodPressure', 'mmHg')
                                        }
                                        placeholder="Ex: 120/80"
                                        className={errors.bloodPressure ? 'border-red-500' : ''}
                                    />
                                    {errors.bloodPressure && (
                                        <p className="text-sm text-red-500">
                                            {errors.bloodPressure}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="heartRate">
                                        Frequência Cardíaca <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="heartRate"
                                        value={formData.heartRate}
                                        onChange={(e) =>
                                            handleInputChange('heartRate', e.target.value)
                                        }
                                        onBlur={() => handleVitalSignBlur('heartRate', 'bpm')}
                                        onFocus={() => handleVitalSignFocus('heartRate', 'bpm')}
                                        placeholder="Ex: 72"
                                        className={errors.heartRate ? 'border-red-500' : ''}
                                    />
                                    {errors.heartRate && (
                                        <p className="text-sm text-red-500">{errors.heartRate}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="temperature">
                                        Temperatura <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="temperature"
                                        value={formData.temperature}
                                        onChange={(e) =>
                                            handleInputChange('temperature', e.target.value)
                                        }
                                        onBlur={() => handleVitalSignBlur('temperature', '°C')}
                                        onFocus={() => handleVitalSignFocus('temperature', '°C')}
                                        placeholder="Ex: 36.5"
                                        className={errors.temperature ? 'border-red-500' : ''}
                                    />
                                    {errors.temperature && (
                                        <p className="text-sm text-red-500">{errors.temperature}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="respiratoryRate">
                                        Frequência Respiratória{' '}
                                        <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="respiratoryRate"
                                        value={formData.respiratoryRate}
                                        onChange={(e) =>
                                            handleInputChange('respiratoryRate', e.target.value)
                                        }
                                        onBlur={() =>
                                            handleVitalSignBlur('respiratoryRate', 'irpm')
                                        }
                                        onFocus={() =>
                                            handleVitalSignFocus('respiratoryRate', 'irpm')
                                        }
                                        placeholder="Ex: 16"
                                        className={errors.respiratoryRate ? 'border-red-500' : ''}
                                    />
                                    {errors.respiratoryRate && (
                                        <p className="text-sm text-red-500">
                                            {errors.respiratoryRate}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="iron">
                                        Ferro <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="iron"
                                        value={formData.iron}
                                        onChange={(e) => handleInputChange('iron', e.target.value)}
                                        onBlur={() => handleVitalSignBlur('iron', 'g/dL')}
                                        onFocus={() => handleVitalSignFocus('iron', 'g/dL')}
                                        placeholder="Ex: 11.5"
                                        className={errors.iron ? 'border-red-500' : ''}
                                    />
                                    {errors.iron && (
                                        <p className="text-sm text-red-500">{errors.iron}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="physicalExamDescription">
                                    Descrição do Exame Físico{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="physicalExamDescription"
                                    value={formData.physicalExamDescription}
                                    onChange={(e) =>
                                        handleInputChange('physicalExamDescription', e.target.value)
                                    }
                                    placeholder="Descreva o exame físico realizado"
                                    rows={3}
                                    className={`resize-none ${errors.physicalExamDescription ? 'border-red-500' : ''}`}
                                />
                                {errors.physicalExamDescription && (
                                    <p className="text-sm text-red-500">
                                        {errors.physicalExamDescription}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="completeBloodCount">
                                    Dados do Hemograma <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="completeBloodCount"
                                    value={formData.completeBloodCount}
                                    onChange={(e) =>
                                        handleInputChange('completeBloodCount', e.target.value)
                                    }
                                    placeholder="Insira os dados do hemograma"
                                    rows={3}
                                    className={`resize-none ${errors.completeBloodCount ? 'border-red-500' : ''}`}
                                />
                                {errors.completeBloodCount && (
                                    <p className="text-sm text-red-500">
                                        {errors.completeBloodCount}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="anthropometricMeasurements">
                                    Medidas Antropométricas <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="anthropometricMeasurements"
                                    value={formData.anthropometricMeasurements}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'anthropometricMeasurements',
                                            e.target.value
                                        )
                                    }
                                    placeholder="Insira as medidas antropométricas"
                                    rows={3}
                                    className={`resize-none ${errors.anthropometricMeasurements ? 'border-red-500' : ''}`}
                                />
                                {errors.anthropometricMeasurements && (
                                    <p className="text-sm text-red-500">
                                        {errors.anthropometricMeasurements}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="rapidTests">
                                    Testes Rápidos <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="rapidTests"
                                    value={formData.rapidTests}
                                    onChange={(e) =>
                                        handleInputChange('rapidTests', e.target.value)
                                    }
                                    placeholder="Insira os resultados dos testes rápidos"
                                    rows={3}
                                    className={`resize-none ${errors.rapidTests ? 'border-red-500' : ''}`}
                                />
                                {errors.rapidTests && (
                                    <p className="text-sm text-red-500">{errors.rapidTests}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Diagnóstico e Condutas
                            </h3>

                            <div className="space-y-2">
                                <Label htmlFor="diagnoses">
                                    Diagnósticos <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="diagnoses"
                                    value={formData.diagnoses}
                                    onChange={(e) => handleInputChange('diagnoses', e.target.value)}
                                    placeholder="Descreva os diagnósticos"
                                    rows={3}
                                    className={`resize-none ${errors.diagnoses ? 'border-red-500' : ''}`}
                                />
                                {errors.diagnoses && (
                                    <p className="text-sm text-red-500">{errors.diagnoses}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expectedResults">
                                    Resultados Esperados <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="expectedResults"
                                    value={formData.expectedResults}
                                    onChange={(e) =>
                                        handleInputChange('expectedResults', e.target.value)
                                    }
                                    placeholder="Descreva os resultados esperados"
                                    rows={3}
                                    className={`resize-none ${errors.expectedResults ? 'border-red-500' : ''}`}
                                />
                                {errors.expectedResults && (
                                    <p className="text-sm text-red-500">{errors.expectedResults}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nursingInterventions">
                                    Intervenções de Enfermagem{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="nursingInterventions"
                                    value={formData.nursingInterventions}
                                    onChange={(e) =>
                                        handleInputChange('nursingInterventions', e.target.value)
                                    }
                                    placeholder="Descreva as intervenções de enfermagem"
                                    rows={3}
                                    className={`resize-none ${errors.nursingInterventions ? 'border-red-500' : ''}`}
                                />
                                {errors.nursingInterventions && (
                                    <p className="text-sm text-red-500">
                                        {errors.nursingInterventions}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="evolution">
                                    Evolução <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="evolution"
                                    value={formData.evolution}
                                    onChange={(e) => handleInputChange('evolution', e.target.value)}
                                    placeholder="Descreva a evolução da paciente"
                                    rows={3}
                                    className={`resize-none ${errors.evolution ? 'border-red-500' : ''}`}
                                />
                                {errors.evolution && (
                                    <p className="text-sm text-red-500">{errors.evolution}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                                disabled={isLoading}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Salvando...' : 'Salvar Prontuário'}
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
