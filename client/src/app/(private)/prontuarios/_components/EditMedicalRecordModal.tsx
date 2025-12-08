'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface MedicalRecord {
    id: string;
    patientId: string;
    patientName: string;
    createdById: string;
    createdByName: string;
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
    };
    edits: Array<{
        nurseName: string;
    }>;
}

interface EditMedicalRecordModalProps {
    record: MedicalRecord;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

interface FormData {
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

export default function EditMedicalRecordModal({
    record,
    open,
    onOpenChange,
    onSuccess,
}: EditMedicalRecordModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<FormData>({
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

    const nurseNames = Array.from(new Set(record.edits.map((edit) => edit.nurseName))).join(', ');
    const nurseLabel = record.edits.length === 1 ? 'Enfermeira' : 'Enfermeiras';

    useEffect(() => {
        if (open) {
            setFormData({
                chiefComplaint: record.chiefComplaint,
                historyOfPresentIllness: record.historyOfPresentIllness,
                pastMedicalHistory: record.pastMedicalHistory,
                familyHistory: record.familyHistory,
                psychobiologicalNeeds: record.psychobiologicalNeeds,
                socialNeeds: record.socialNeeds,
                spiritualNeeds: record.spiritualNeeds,
                bloodPressure: record.bloodPressure,
                heartRate: record.heartRate,
                temperature: record.temperature,
                respiratoryRate: record.respiratoryRate,
                iron: record.iron,
                physicalExamDescription: record.physicalExamDescription,
                completeBloodCount: record.completeBloodCount,
                anthropometricMeasurements: record.anthropometricMeasurements,
                rapidTests: record.rapidTests,
                diagnoses: record.diagnoses,
                expectedResults: record.expectedResults,
                nursingInterventions: record.nursingInterventions,
                evolution: record.evolution,
            });
            setErrors({});
        }
    }, [open, record]);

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
        if (!formData.evolution.trim())
            newErrors.evolution = 'Observações e evolução são obrigatórias';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) {
            toast.error('Por favor, preencha todos os campos obrigatórios');
            return;
        }

        try {
            setIsLoading(true);

            await api.patch(`/medical-records/${record.id}`, formData);

            toast.success('Prontuário atualizado com sucesso!');
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error('Erro ao atualizar prontuário:', error);
            const err = asAxiosError(error);
            const errorMessage =
                err.response?.data?.message || 'Erro ao atualizar prontuário. Tente novamente.';
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar Prontuário</DialogTitle>
                    <DialogDescription>
                        Atualize as informações do prontuário médico da paciente.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        {/* Campos Não Editáveis */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="patientName">Paciente</Label>
                                <Input
                                    id="patientName"
                                    value={record.patient.name}
                                    disabled
                                    className="bg-gray-100"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nurseName">{nurseLabel}</Label>
                                <Input
                                    id="nurseName"
                                    value={nurseNames}
                                    disabled
                                    className="bg-gray-100"
                                />
                            </div>
                        </div>

                        {/* SEÇÃO: ANAMNESE */}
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

                        {/* SEÇÃO: EXAME FÍSICO */}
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

                        {/* SEÇÃO: DIAGNÓSTICO E CONDUTAS */}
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
                                    Observações e Evolução <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="evolution"
                                    value={formData.evolution}
                                    onChange={(e) => handleInputChange('evolution', e.target.value)}
                                    placeholder="Descreva as observações e evolução do quadro"
                                    rows={3}
                                    className={`resize-none ${errors.evolution ? 'border-red-500' : ''}`}
                                />
                                {errors.evolution && (
                                    <p className="text-sm text-red-500">{errors.evolution}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Botões de Ação */}
                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Salvando...
                                </>
                            ) : (
                                'Salvar Alterações'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
