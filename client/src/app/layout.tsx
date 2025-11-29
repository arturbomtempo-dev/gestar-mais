import { AppLayout } from '@/components/AppLayout';
import BlipChat from '@/components/BlipChat';
import { QueryProvider } from '@/providers/QueryProvider';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { AuthProvider } from '../contexts/AuthContext';
import './globals.css';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'Gestar+',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="pt-BR" data-theme="light" suppressHydrationWarning>
            <body className={`${inter.variable} antialiased`}>
                <QueryProvider>
                    <AuthProvider>
                        <AppLayout>
                            <main className="flex-1 flex flex-col">{children}</main>
                        </AppLayout>
                        <Toaster theme="light" position="top-center" />
                        <BlipChat />
                    </AuthProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
