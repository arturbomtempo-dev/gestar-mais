'use client';

import { MedicalRecordPDF } from '@/components/medical-record/MedicalRecordPDF';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { pdf } from '@react-pdf/renderer';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Download, Edit } from 'lucide-react';
import { useState } from 'react';
import EditMedicalRecordModal from './EditMedicalRecordModal';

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

interface MedicalRecordAccordionProps {
    record: MedicalRecord;
    onSuccess?: () => void;
}

export default function MedicalRecordAccordion({ record, onSuccess }: MedicalRecordAccordionProps) {
    const { user } = useAuth();
    const [editModalOpen, setEditModalOpen] = useState(false);
    const nurseNames = Array.from(new Set(record.edits.map((edit) => edit.nurseName))).join(', ');

    const isNurse = user?.role === 'NURSE';
    const isPatient = user?.role === 'PATIENT';

    const handleEdit = () => {
        setEditModalOpen(true);
    };

    const handleExportPDF = async () => {
        try {
            const emissionDate = new Date();

            const blob = await pdf(
                <MedicalRecordPDF record={record} emissionDate={emissionDate} />
            ).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const fileName = `prontuario-${record.patient.name.replace(/\s+/g, '-')}-${format(emissionDate, 'dd-MM-yyyy-HHmm', { locale: ptBR })}.pdf`;
            link.download = fileName;
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
        }
    };

    return (
        <>
            {isNurse && (
                <EditMedicalRecordModal
                    record={record}
                    open={editModalOpen}
                    onOpenChange={setEditModalOpen}
                    onSuccess={onSuccess}
                />
            )}

            <Accordion type="single" collapsible className="w-full">
                <AccordionItem
                    value={record.id}
                    className="rounded-lg border bg-white px-6 shadow-sm"
                >
                    <AccordionTrigger className="hover:no-underline">
                        <div className="flex w-full items-center justify-between pr-4">
                            <div className="flex-1 text-left">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {isPatient ? 'Meu Prontuário' : record.patient.name}
                                </h3>
                                {isNurse && (
                                    <>
                                        <p className="text-sm text-gray-500">
                                            {record.patient.email}
                                        </p>
                                        <p className="mt-1 text-sm text-gray-600">
                                            {record.edits.length === 1
                                                ? `Enfermeira: ${nurseNames}`
                                                : `Enfermeiras: ${nurseNames}`}
                                        </p>
                                    </>
                                )}
                                {isPatient && (
                                    <p className="mt-1 text-sm text-gray-600">
                                        Criado em:{' '}
                                        {format(new Date(record.createdAt), 'dd/MM/yyyy', {
                                            locale: ptBR,
                                        })}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {isNurse && (
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEdit();
                                        }}
                                        className="inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
                                    >
                                        <Edit className="h-4 w-4" />
                                        Editar
                                    </div>
                                )}
                                <div
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleExportPDF();
                                    }}
                                    className="inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
                                >
                                    <Download className="h-4 w-4" />
                                    Exportar PDF
                                </div>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-6 pt-4">
                        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-6">
                            <h3 className="mb-4 text-lg font-semibold text-gray-900">Anamnese</h3>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    Queixa Principal
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.chiefComplaint}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    História da Doença Atual
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.historyOfPresentIllness}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    História Pregressa
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.pastMedicalHistory}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    História Familiar
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.familyHistory}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-3 font-semibold text-purple-600">Necessidades</h4>
                                <div className="space-y-4">
                                    <div>
                                        <p className="mb-1 text-sm font-medium text-gray-600">
                                            Psicobiológicas
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                                            {record.psychobiologicalNeeds}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="mb-1 text-sm font-medium text-gray-600">
                                            Sociais
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                                            {record.socialNeeds}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="mb-1 text-sm font-medium text-gray-600">
                                            Espirituais
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                                            {record.spiritualNeeds}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-6">
                            <h3 className="mb-4 text-lg font-semibold text-gray-900">
                                Exame Físico
                            </h3>

                            <div>
                                <h4 className="mb-3 font-semibold text-purple-600">
                                    Sinais Vitais
                                </h4>
                                <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            Pressão Arterial
                                        </p>
                                        <p className="text-sm font-semibold text-gray-700">
                                            {record.bloodPressure} mmHg
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            Frequência Cardíaca
                                        </p>
                                        <p className="text-sm font-semibold text-gray-700">
                                            {record.heartRate} bpm
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            Temperatura
                                        </p>
                                        <p className="text-sm font-semibold text-gray-700">
                                            {record.temperature}°C
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">
                                            Frequência Respiratória
                                        </p>
                                        <p className="text-sm font-semibold text-gray-700">
                                            {record.respiratoryRate} irpm
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-500">Ferro</p>
                                        <p className="text-sm font-semibold text-gray-700">
                                            {record.iron} g/dL
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    Descrição do Exame Físico
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.physicalExamDescription}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-3 font-semibold text-purple-600">
                                    Dados Laboratoriais
                                </h4>
                                <div className="space-y-4">
                                    <div>
                                        <p className="mb-1 text-sm font-medium text-gray-600">
                                            Hemograma Completo
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                                            {record.completeBloodCount}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="mb-1 text-sm font-medium text-gray-600">
                                            Medidas Antropométricas
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                                            {record.anthropometricMeasurements}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="mb-1 text-sm font-medium text-gray-600">
                                            Testes Rápidos
                                        </p>
                                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                                            {record.rapidTests}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-6">
                            <h3 className="mb-4 text-lg font-semibold text-gray-900">
                                Diagnóstico e Condutas
                            </h3>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">Diagnósticos</h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.diagnoses}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    Resultados Esperados
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.expectedResults}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    Intervenções de Enfermagem
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.nursingInterventions}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-semibold text-purple-600">
                                    Observações e Evolução
                                </h4>
                                <p className="whitespace-pre-wrap text-sm text-gray-700">
                                    {record.evolution}
                                </p>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </>
    );
}
