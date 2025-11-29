import { MonthlyReportData, MONTHS } from '@/interfaces/monthly-report/monthly-report.types';
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import React from 'react';

const COLORS = {
    primaryColor: '#b26be4',
    primaryDark: '#7311d4',
    gray900: '#111827',
    borderColor: '#d7d7d7',
    textStrong: '#403a42',
    textMuted: '#6c5d72',
    placeholder: '#95869a',
    blackColor: '#000',
    whiteColor: '#fff',
};

const styles = StyleSheet.create({
    page: {
        padding: 32,
        fontFamily: 'Helvetica',
        backgroundColor: COLORS.whiteColor,
    },
    header: {
        marginBottom: 0,
        padding: 20,
        backgroundColor: COLORS.whiteColor,
        borderRadius: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primaryDark,
        marginBottom: 12,
        textAlign: 'center',
    },
    nurseInfo: {
        fontSize: 11,
        color: COLORS.textStrong,
        marginBottom: 8,
        textAlign: 'center',
    },
    timeline: {
        marginTop: 5,
        marginBottom: 10,
    },
    dateSection: {
        marginBottom: 16,
    },
    dateHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    dateDot: {
        width: 12,
        height: 12,
        backgroundColor: COLORS.primaryDark,
        borderRadius: 999,
        marginRight: 8,
        borderWidth: 3,
        borderColor: COLORS.whiteColor,
    },
    dateText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.primaryDark,
    },
    card: {
        backgroundColor: COLORS.whiteColor,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
    },
    cardGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    cardItem: {
        width: '25%',
        paddingRight: 8,
    },
    cardLabel: {
        fontSize: 10,
        marginBottom: 3,
        color: COLORS.textStrong,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardValue: {
        fontSize: 11,
        fontWeight: 'bold',
        color: COLORS.blackColor,
    },
    cardValuePurple: {
        fontSize: 11,
        fontWeight: 'bold',
        color: COLORS.primaryDark,
    },
    observationSection: {
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColor,
        marginTop: 10,
        paddingTop: 10,
    },
    observationLabel: {
        fontSize: 10,
        color: COLORS.textStrong,
        marginBottom: 5,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    observationText: {
        fontSize: 11,
        color: COLORS.blackColor,
        lineHeight: 1.4,
    },
    notesSection: {
        marginTop: 12,
        borderWidth: 2,
        borderColor: COLORS.primaryColor,
        borderRadius: 8,
        padding: 16,
        backgroundColor: COLORS.whiteColor,
    },
    notesTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.primaryColor,
        marginBottom: 10,
    },
    summarySection: {
        backgroundColor: COLORS.whiteColor,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    summaryItem: {
        alignItems: 'center',
        borderColor: COLORS.borderColor,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 24,
        paddingVertical: 12,
    },
    summaryLabel: {
        fontSize: 10,
        color: COLORS.textStrong,
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primaryDark,
    },
    noteLine: {
        height: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.placeholder,
    },
});

interface MonthlyReportPDFProps {
    data: MonthlyReportData;
}

export function MonthlyReportPDF({ data }: MonthlyReportPDFProps) {
    const groupedByDate = data.appointments.reduce(
        (acc, appointment) => {
            const dateKey = appointment.date;
            if (!acc[dateKey]) {
                acc[dateKey] = [];
            }
            acc[dateKey].push(appointment);
            return acc;
        },
        {} as Record<string, typeof data.appointments>
    );

    const sortedDates = Object.keys(groupedByDate).sort();

    const totalFormattedValue = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(data.totalValue);

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <View style={styles.header}>
                    <Text style={styles.title}>
                        Relatório Mensal - {MONTHS[data.month - 1]} {data.year}
                    </Text>
                    <Text style={styles.nurseInfo}>Enfermeira: {data.nurseName}</Text>
                    {data.coren && <Text style={styles.nurseInfo}>{data.coren}</Text>}
                </View>

                <View style={styles.summarySection}>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total de Consultas</Text>
                        <Text style={styles.summaryValue}>{data.total}</Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Valor Total</Text>
                        <Text style={styles.summaryValue}>{totalFormattedValue}</Text>
                    </View>
                </View>

                <View style={styles.timeline}>
                    {sortedDates.map((dateKey, dateIndex) => {
                        const appointments = groupedByDate[dateKey];
                        const formattedDate = format(new Date(dateKey), 'dd/MM/yyyy', {
                            locale: ptBR,
                        });

                        return (
                            <View key={dateKey} style={styles.dateSection}>
                                <View style={styles.dateHeader}>
                                    <View style={styles.dateDot} />
                                    <Text style={styles.dateText}>{formattedDate}</Text>
                                </View>

                                {appointments.map((appointment, index) => {
                                    const formattedValue = new Intl.NumberFormat('pt-BR', {
                                        style: 'currency',
                                        currency: 'BRL',
                                    }).format(appointment.serviceValue);

                                    return (
                                        <View key={appointment.id} style={styles.card}>
                                            <View style={styles.cardGrid}>
                                                <View style={styles.cardItem}>
                                                    <Text style={styles.cardLabel}>Paciente</Text>
                                                    <Text style={styles.cardValue}>
                                                        {appointment.patientName}
                                                    </Text>
                                                </View>
                                                <View style={styles.cardItem}>
                                                    <Text style={styles.cardLabel}>Serviço</Text>
                                                    <Text style={styles.cardValue}>
                                                        {appointment.serviceName}
                                                    </Text>
                                                </View>
                                                <View style={styles.cardItem}>
                                                    <Text style={styles.cardLabel}>Horário</Text>
                                                    <Text style={styles.cardValue}>
                                                        {appointment.startTime} -{' '}
                                                        {appointment.endTime}
                                                    </Text>
                                                </View>
                                                <View style={styles.cardItem}>
                                                    <Text style={styles.cardLabel}>Valor</Text>
                                                    <Text style={styles.cardValuePurple}>
                                                        {formattedValue}
                                                    </Text>
                                                </View>
                                            </View>

                                            {appointment.observation && (
                                                <View style={styles.observationSection}>
                                                    <Text style={styles.observationLabel}>
                                                        Observações
                                                    </Text>
                                                    <Text style={styles.observationText}>
                                                        {appointment.observation}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    );
                                })}
                            </View>
                        );
                    })}
                </View>

                <View style={styles.notesSection}>
                    <Text style={styles.notesTitle}>Anotações</Text>
                    <View style={{ gap: 8 }}>
                        {[...Array(12)].map((_, i) => (
                            <View key={i} style={styles.noteLine} />
                        ))}
                    </View>
                </View>
            </Page>
        </Document>
    );
}
