import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
    it('connects to the database when the module starts', async () => {
        const service = new PrismaService();
        const connect = jest.spyOn(service, '$connect').mockResolvedValue();

        await service.onModuleInit();

        expect(connect).toHaveBeenCalledTimes(1);
    });
});
