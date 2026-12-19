import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { multerConfig } from './multer.config';

describe('multerConfig', () => {
    function filter(originalname: string) {
        const callback = jest.fn();
        multerConfig.fileFilter({} as Request, { originalname } as Express.Multer.File, callback);
        return callback;
    }

    it.each(['photo.png', 'photo.jpg', 'photo.JPEG', 'photo.webp'])('accepts %s', (name) => {
        expect(filter(name)).toHaveBeenCalledWith(null, true);
    });

    it.each(['document.pdf', 'script.svg', 'archive'])('rejects %s', (name) => {
        expect(filter(name)).toHaveBeenCalledWith(expect.any(BadRequestException), false);
    });
});
