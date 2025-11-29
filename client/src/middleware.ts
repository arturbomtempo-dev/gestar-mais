import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

function getRoutePermission(pathname: string): { isPrivate: boolean; requiredRole?: string } {
    if (
        pathname.startsWith('/categorias') ||
        pathname.startsWith('/cadastro-servico') ||
        pathname.startsWith('/editar-servico')
    ) {
        return { isPrivate: true, requiredRole: 'ADMIN' };
    }

    if (
        pathname.startsWith('/perfil-enfermeira') ||
        pathname.startsWith('/editar-dados-enfermeira')
    ) {
        return { isPrivate: true, requiredRole: 'NURSE' };
    }

    if (pathname.startsWith('/perfil-paciente') || pathname.startsWith('/editar-dados-paciente')) {
        return { isPrivate: true, requiredRole: 'PATIENT' };
    }

    if (pathname.startsWith('/calendario')) {
        return { isPrivate: true, requiredRole: 'NURSE_OR_PATIENT' };
    }

    return { isPrivate: false };
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.includes('.')) {
        return NextResponse.next();
    }

    const { isPrivate, requiredRole } = getRoutePermission(pathname);

    if (!isPrivate) {
        return NextResponse.next();
    }

    const token = request.cookies.get('access_token')?.value;

    if (!token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        const userRole = payload.role;

        let hasPermission = false;

        if (requiredRole === 'ADMIN') {
            hasPermission = userRole === 'ADMIN';
        } else if (requiredRole === 'NURSE') {
            hasPermission = ['NURSE', 'ADMIN'].includes(userRole);
        } else if (requiredRole === 'PATIENT') {
            hasPermission = ['PATIENT', 'ADMIN'].includes(userRole);
        } else if (requiredRole === 'NURSE_OR_PATIENT') {
            hasPermission = ['NURSE', 'PATIENT'].includes(userRole);
        }

        if (!hasPermission) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        return NextResponse.next();
    } catch (error) {
        console.error('Erro ao decodificar token:', error);
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('access_token');
        return response;
    }
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
