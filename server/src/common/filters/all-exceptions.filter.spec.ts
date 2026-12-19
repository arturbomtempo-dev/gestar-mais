import { ArgumentsHost, BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
    const filter = new AllExceptionsFilter();
    let json: jest.Mock;
    let status: jest.Mock;
    let host: ArgumentsHost;

    beforeEach(() => {
        json = jest.fn();
        status = jest.fn().mockReturnValue({ json });
        host = {
            switchToHttp: () => ({
                getResponse: () => ({ status }),
                getRequest: () => ({ url: '/users' }),
            }),
        } as unknown as ArgumentsHost;
    });

    function prismaError(code: string, meta?: Record<string, unknown>) {
        return new Prisma.PrismaClientKnownRequestError('Database failure', {
            code,
            clientVersion: 'test',
            meta,
        });
    }

    it('keeps the status and message of HTTP exceptions', () => {
        filter.catch(new NotFoundException('User not found'), host);

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({ statusCode: 404, message: 'User not found', path: '/users' })
        );
    });

    it('keeps validation messages', () => {
        filter.catch(new BadRequestException(['email must be an email']), host);

        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({ statusCode: 400, message: ['email must be an email'] })
        );
    });

    it('translates unique constraint violations', () => {
        filter.catch(prismaError('P2002', { target: ['email', 'cpf'] }), host);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({ message: 'Duplicate value for field(s): email, cpf' })
        );
    });

    it('hides other database errors', () => {
        filter.catch(prismaError('P2025'), host);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Database error' }));
    });

    it('answers unknown exceptions with an internal server error', () => {
        filter.catch('unexpected', host);

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({ statusCode: 500, message: 'Internal server error' })
        );
    });
});
