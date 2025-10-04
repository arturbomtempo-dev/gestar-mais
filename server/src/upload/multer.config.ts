import { BadRequestException } from '@nestjs/common';
import { extname } from 'path';

const allowedExt = ['.png', '.jpg', '.jpeg', '.webp'];

export const multerConfig = {
    fileFilter: (req, file, cb) => {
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
