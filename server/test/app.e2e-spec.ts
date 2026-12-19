import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { Roles, User } from '@prisma/client';
import bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from 'src/app.module';
import { configureApp } from 'src/config/app.config';
import { MailService } from 'src/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { buildService, buildUser } from 'src/testing/fixtures';
import { createPrismaMock, PrismaMock } from 'src/testing/prisma.mock';

describe('Gestar+ API (e2e)', () => {
    let app: INestApplication<App>;
    let prisma: PrismaMock;
    let jwtService: JwtService;

    const users: Record<string, User> = {
        'patient-id': buildUser({ id: 'patient-id', role: Roles.PATIENT }),
        'admin-id': buildUser({ id: 'admin-id', role: Roles.ADMIN, email: 'admin@example.com' }),
        'nurse-id': buildUser({
            id: 'nurse-id',
            role: Roles.NURSE,
            email: 'milena@example.com',
            password: bcrypt.hashSync('correct-password', 4),
        }),
    };

    function tokenFor(userId: string): string {
        const user = users[userId];
        return jwtService.sign({
            name: user.name,
            email: user.email,
            role: user.role,
            sub: user.id,
        });
    }

    beforeAll(async () => {
        prisma = createPrismaMock();

        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(PrismaService)
            .useValue(prisma)
            .overrideProvider(MailService)
            .useValue({})
            .compile();

        app = configureApp(moduleRef.createNestApplication()) as INestApplication<App>;
        await app.init();

        jwtService = app.get(JwtService);
    });

    afterAll(async () => {
        await app.close();
    });

    beforeEach(() => {
        jest.clearAllMocks();
        prisma.user.findUnique.mockImplementation(
            ({ where }: { where: { id?: string; email?: string } }) =>
                Promise.resolve(
                    Object.values(users).find(
                        (user) => user.id === where.id || user.email === where.email
                    ) ?? null
                )
        );
    });

    describe('public routes', () => {
        it('lists the active services without authentication', async () => {
            prisma.service.findMany.mockResolvedValue([buildService()]);

            const response = await request(app.getHttpServer()).get('/services/active').expect(200);

            expect(response.body).toEqual([
                expect.objectContaining({ id: 'service-id', title: 'Consulta pré-natal' }),
            ]);
        });
    });

    describe('authentication', () => {
        it('rejects protected routes without a token', async () => {
            const response = await request(app.getHttpServer()).get('/users').expect(401);

            expect(response.body).toEqual(
                expect.objectContaining({ statusCode: 401, path: '/users' })
            );
        });

        it('rejects an invalid token', async () => {
            await request(app.getHttpServer())
                .get('/auth/me')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401);
        });

        it('validates the login payload', async () => {
            await request(app.getHttpServer())
                .post('/auth/login')
                .send({ email: 'not-an-email' })
                .expect(400);
        });

        it('answers wrong credentials with 401', async () => {
            await request(app.getHttpServer())
                .post('/auth/login')
                .send({ email: 'milena@example.com', password: 'wrong-password' })
                .expect(401);
        });

        it('returns a token that authenticates the user', async () => {
            const login = await request(app.getHttpServer())
                .post('/auth/login')
                .send({ email: 'milena@example.com', password: 'correct-password' })
                .expect(201);

            const { access_token: token } = login.body as { access_token: string };

            const me = await request(app.getHttpServer())
                .get('/auth/me')
                .set('Authorization', `Bearer ${token}`)
                .expect(200);

            expect(me.body).toEqual({
                name: users['nurse-id'].name,
                email: 'milena@example.com',
                role: Roles.NURSE,
                sub: 'nurse-id',
            });
        });
    });

    describe('authorization', () => {
        it('allows only admins to list every user', async () => {
            prisma.user.findMany.mockResolvedValue([]);

            await request(app.getHttpServer())
                .get('/users')
                .set('Authorization', `Bearer ${tokenFor('patient-id')}`)
                .expect(403);

            await request(app.getHttpServer())
                .get('/users')
                .set('Authorization', `Bearer ${tokenFor('admin-id')}`)
                .expect(200);
        });

        it('allows only admins to delete users', async () => {
            await request(app.getHttpServer())
                .delete('/users/nurse-id')
                .set('Authorization', `Bearer ${tokenFor('patient-id')}`)
                .expect(403);

            expect(prisma.user.delete).not.toHaveBeenCalled();
        });

        it('prevents users from editing another profile', async () => {
            await request(app.getHttpServer())
                .patch('/users/nurse-id')
                .set('Authorization', `Bearer ${tokenFor('patient-id')}`)
                .send({ name: 'Outro nome' })
                .expect(403);

            expect(prisma.user.update).not.toHaveBeenCalled();
        });

        it('lets admins edit the profile identified in the route', async () => {
            prisma.user.update.mockResolvedValue(users['nurse-id']);

            const response = await request(app.getHttpServer())
                .patch('/users/nurse-id')
                .set('Authorization', `Bearer ${tokenFor('admin-id')}`)
                .send({ name: 'Milena Souza' })
                .expect(200);

            expect(prisma.user.update).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: 'nurse-id' } })
            );
            expect(response.body).not.toHaveProperty('password');
        });
    });
});
