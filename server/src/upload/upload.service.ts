import { Inject, Injectable } from '@nestjs/common';
import { v2 as Cloudinary } from 'cloudinary';

@Injectable()
export class UploadService {
    constructor(@Inject('CLOUDINARY') private cloudinary: typeof Cloudinary) {}

    async uploadImage(file: Express.Multer.File, folder = 'gestar/users') {
        return new Promise<string>((resolve, reject) => {
            const stream = this.cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: 'image',
                },
                (error, result) => {
                    if (error) return reject(new Error(error.message));
                    if (!result) return reject(new Error('Cloudinary returned undefined result'));
                    resolve(result.secure_url);
                }
            );

            stream.end(file.buffer);
        });
    }
}
