'use client';

import { MonthlyReportData } from '@/interfaces/monthly-report/monthly-report.types';
import { pdf } from '@react-pdf/renderer';
import { PrinterIcon } from 'lucide-react';
import { MonthlyReportPDF } from '../MonthlyReportPDF';

interface PrintButtonProps {
    reportData: MonthlyReportData | null;
    disabled: boolean;
}

export function PrintButton({ reportData, disabled }: PrintButtonProps) {
    const handlePrint = async () => {
        if (!reportData) return;

        try {
            const blob = await pdf(<MonthlyReportPDF data={reportData} />).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `relatorio-${reportData.month}-${reportData.year}-${reportData.nurseName}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
        }
    };

    return (
        <button
            onClick={handlePrint}
            disabled={disabled}
            className="flex items-center gap-2 px-5 py-2 bg-[var(--primary-color)] text-white rounded-lg hover:bg-[var(--hover-color)] transition-colors disabled:bg-gray-300 cursor-pointer disabled:cursor-not-allowed disabled:hover:bg-gray-300 font-medium"
        >
            <PrinterIcon className="h-5 w-5" />
            Imprimir relatório
        </button>
    );
}
