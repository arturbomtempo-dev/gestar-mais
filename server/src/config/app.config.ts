import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';
import { getCorsConfig } from './cors.config';

export function configureApp(app: INestApplication): INestApplication {
    app.use(cookieParser());
    app.enableCors(getCorsConfig());

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        })
    );

    app.useGlobalFilters(new AllExceptionsFilter());

    return app;
}
