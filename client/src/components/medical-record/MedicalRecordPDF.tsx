import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const COLORS = {
    primaryColor: '#b26be4',
    primaryLight: '#d3a9e7',
    primaryDark: '#7311d4',
    textStrong: '#403a42',
    textMuted: '#6c5d72',
    borderColor: '#d7d7d7',
    blackColor: '#000',
    whiteColor: '#fff',
};

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontFamily: 'Helvetica',
        backgroundColor: COLORS.whiteColor,
    },
    header: {
        marginBottom: 24,
        paddingBottom: 16,
        borderBottomWidth: 2,
        borderBottomColor: COLORS.primaryColor,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.primaryDark,
        marginBottom: 4,
        textAlign: 'center',
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 11,
        color: COLORS.textMuted,
        textAlign: 'center',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    infoBlock: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 9,
        color: COLORS.textMuted,
        marginBottom: 3,
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    infoValue: {
        fontSize: 11,
        fontWeight: 'bold',
        color: COLORS.textStrong,
    },
    section: {
        marginBottom: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.primaryDark,
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    fieldGroup: {
        marginBottom: 10,
    },
    fieldLabel: {
        fontSize: 9,
        color: COLORS.textMuted,
        marginBottom: 3,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    fieldValue: {
        fontSize: 10,
        color: COLORS.blackColor,
        lineHeight: 1.4,
    },
    vitalSignsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    vitalSignItem: {
        width: '23%',
    },
    footer: {
        marginTop: 40,
        paddingTop: 20,
        borderTopWidth: 2,
        borderTopColor: COLORS.primaryColor,
        alignItems: 'center',
    },
    signatureBlock: {
        width: '60%',
        alignItems: 'center',
    },
    signatureLine: {
        width: '100%',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.blackColor,
        marginBottom: 8,
        height: 50,
    },
    signatureLabel: {
        fontSize: 10,
        color: COLORS.textStrong,
        textAlign: 'center',
        marginBottom: 2,
    },
    emissionDate: {
        fontSize: 9,
        color: COLORS.textMuted,
        textAlign: 'center',
        marginTop: 16,
    },
});

interface MedicalRecord {
    id: string;
    patientName: string;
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
        nurseName: string;
    }>;
}

interface MedicalRecordPDFProps {
    record: MedicalRecord;
    emissionDate: Date;
}

export function MedicalRecordPDF({ record, emissionDate }: MedicalRecordPDFProps) {
    const nurseNames = Array.from(new Set(record.edits.map((edit) => edit.nurseName))).join(', ');
    const nurseLabel =
        record.edits.length === 1 ? 'Enfermeira Responsável' : 'Enfermeiras Responsáveis';

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>PRONTUÁRIO MÉDICO</Text>
                    <Text style={styles.subtitle}>Registro de Consulta de Enfermagem</Text>
                </View>

                {/* Info Row */}
                <View style={styles.infoRow}>
                    <View style={styles.infoBlock}>
                        <Text style={styles.infoLabel}>Paciente</Text>
                        <Text style={styles.infoValue}>{record.patient.name}</Text>
                    </View>
                    <View style={styles.infoBlock}>
                        <Text style={styles.infoLabel}>{nurseLabel}</Text>
                        <Text style={styles.infoValue}>{nurseNames}</Text>
                    </View>
                </View>

                {/* SEÇÃO 1: ANAMNESE */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Anamnese</Text>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Queixa Principal</Text>
                        <Text style={styles.fieldValue}>{record.chiefComplaint}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>História da Doença Atual</Text>
                        <Text style={styles.fieldValue}>{record.historyOfPresentIllness}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>História Pregressa</Text>
                        <Text style={styles.fieldValue}>{record.pastMedicalHistory}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>História Familiar</Text>
                        <Text style={styles.fieldValue}>{record.familyHistory}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Necessidades Psicobiológicas</Text>
                        <Text style={styles.fieldValue}>{record.psychobiologicalNeeds}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Necessidades Sociais</Text>
                        <Text style={styles.fieldValue}>{record.socialNeeds}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Necessidades Espirituais</Text>
                        <Text style={styles.fieldValue}>{record.spiritualNeeds}</Text>
                    </View>
                </View>

                {/* SEÇÃO 2: EXAME FÍSICO */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Exame Físico</Text>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Sinais Vitais</Text>
                        <View style={styles.vitalSignsGrid}>
                            <View style={styles.vitalSignItem}>
                                <Text style={styles.fieldLabel}>PA</Text>
                                <Text style={styles.fieldValue}>{record.bloodPressure}</Text>
                            </View>
                            <View style={styles.vitalSignItem}>
                                <Text style={styles.fieldLabel}>FC</Text>
                                <Text style={styles.fieldValue}>{record.heartRate}</Text>
                            </View>
                            <View style={styles.vitalSignItem}>
                                <Text style={styles.fieldLabel}>Temp</Text>
                                <Text style={styles.fieldValue}>{record.temperature}</Text>
                            </View>
                            <View style={styles.vitalSignItem}>
                                <Text style={styles.fieldLabel}>FR</Text>
                                <Text style={styles.fieldValue}>{record.respiratoryRate}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Exame Físico</Text>
                        <Text style={styles.fieldValue}>{record.physicalExamDescription}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Dados do Hemograma</Text>
                        <Text style={styles.fieldValue}>{record.completeBloodCount}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Ferro</Text>
                        <Text style={styles.fieldValue}>{record.iron}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Medidas Antropométricas</Text>
                        <Text style={styles.fieldValue}>{record.anthropometricMeasurements}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Testes Rápidos</Text>
                        <Text style={styles.fieldValue}>{record.rapidTests}</Text>
                    </View>
                </View>

                {/* SEÇÃO 3: DIAGNÓSTICO E CONDUTAS */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Diagnóstico e Condutas</Text>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Diagnósticos</Text>
                        <Text style={styles.fieldValue}>{record.diagnoses}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Resultados Esperados</Text>
                        <Text style={styles.fieldValue}>{record.expectedResults}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Intervenções de Enfermagem</Text>
                        <Text style={styles.fieldValue}>{record.nursingInterventions}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Observações</Text>
                        <Text style={styles.fieldValue}>{record.evolution}</Text>
                    </View>
                </View>

                {/* Footer with signature */}
                <View style={styles.footer}>
                    <View style={styles.signatureBlock}>
                        <View style={styles.signatureLine} />
                        <Text style={styles.signatureLabel}>Assinatura da Enfermeira</Text>
                        <Text style={styles.signatureLabel}>{nurseNames}</Text>
                    </View>
                </View>

                {/* Emission Date */}
                <Text style={styles.emissionDate}>
                    Emitido em{' '}
                    {format(emissionDate, "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                </Text>
            </Page>
        </Document>
    );
}
