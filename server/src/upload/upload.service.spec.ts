import { Test } from '@nestjs/testing';
import { UploadApiErrorResponse, UploadApiResponse, UploadResponseCallback } from 'cloudinary';
import { UploadService } from './upload.service';

describe('UploadService', () => {
    let service: UploadService;
    let end: jest.Mock;
    let respond: (
        error?: Partial<UploadApiErrorResponse>,
        result?: Partial<UploadApiResponse>
    ) => void;
    let uploadStream: jest.Mock;

    const file = { buffer: Buffer.from('image') } as Express.Multer.File;

    beforeEach(async () => {
        end = jest.fn();
        uploadStream = jest.fn((_options: object, callback: UploadResponseCallback) => {
            respond = (error, result) =>
                callback(error as UploadApiErrorResponse, result as UploadApiResponse);
            return { end };
        });

        const moduleRef = await Test.createTestingModule({
            providers: [
                UploadService,
                { provide: 'CLOUDINARY', useValue: { uploader: { upload_stream: uploadStream } } },
            ],
        }).compile();

        service = moduleRef.get(UploadService);
    });

    it('streams the file to the folder and resolves with the secure url', async () => {
        const upload = service.uploadImage(file, 'gestar/services');
        respond(undefined, { secure_url: 'https://cdn/image.png' });

        await expect(upload).resolves.toBe('https://cdn/image.png');
        expect(uploadStream).toHaveBeenCalledWith(
            { folder: 'gestar/services', resource_type: 'image' },
            expect.any(Function)
        );
        expect(end).toHaveBeenCalledWith(file.buffer);
    });

    it('uses the users folder by default', async () => {
        const upload = service.uploadImage(file);
        respond(undefined, { secure_url: 'https://cdn/image.png' });
        await upload;

        expect(uploadStream).toHaveBeenCalledWith(
            { folder: 'gestar/users', resource_type: 'image' },
            expect.any(Function)
        );
    });

    it('rejects when cloudinary returns an error', async () => {
        const upload = service.uploadImage(file);
        respond({ message: 'Invalid image' });

        await expect(upload).rejects.toThrow('Invalid image');
    });

    it('rejects when cloudinary returns no result', async () => {
        const upload = service.uploadImage(file);
        respond();

        await expect(upload).rejects.toThrow('Cloudinary returned undefined result');
    });
});
