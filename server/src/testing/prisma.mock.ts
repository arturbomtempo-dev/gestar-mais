import { PrismaService } from 'src/prisma/prisma.service';

const delegateMethods = [
    'findUnique',
    'findFirst',
    'findMany',
    'create',
    'createMany',
    'update',
    'updateMany',
    'delete',
    'deleteMany',
    'count',
] as const;

const models = [
    'user',
    'appointment',
    'service',
    'schedule',
    'category',
    'categoryService',
    'nurseService',
    'educationalContent',
    'educationalContentLink',
    'categoryEducationalContent',
    'passwordReset',
] as const;

export type DelegateMock = Record<(typeof delegateMethods)[number], jest.Mock>;

export type PrismaMock = Record<(typeof models)[number], DelegateMock>;

export function createPrismaMock(): PrismaMock {
    return Object.fromEntries(
        models.map((model) => [
            model,
            Object.fromEntries(delegateMethods.map((method) => [method, jest.fn()])),
        ])
    ) as PrismaMock;
}

export function providePrismaMock(prisma: PrismaMock) {
    return { provide: PrismaService, useValue: prisma };
}
