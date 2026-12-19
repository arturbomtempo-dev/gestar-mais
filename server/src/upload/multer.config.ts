import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { extname } from 'path';

const allowedExt = ['.png', '.jpg', '.jpeg', '.webp'];

export const multerConfig = {
    fileFilter: (
        req: Request,
        file: Express.Multer.File,
        cb: (error: Error | null, acceptFile: boolean) => void
    ) => {
        const ext = extname(file.originalname).toLowerCase();

        if (!allowedExt.includes(ext)) {
            return cb(
                new BadRequestException('Invalid file type. Only PNG, JPG, JPEG, WEBP are allowed'),
                false
            );
        }
        cb(null, true);
    },
};
