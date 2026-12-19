import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { getCorsConfig } from './config/cors.config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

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

    if (process.env.NODE_ENV !== 'production') {
        const config = new DocumentBuilder()
            .setTitle('Gestar+ API')
            .setDescription(
                'API completa para gestão de consultas de enfermagem. ' +
                    'Sistema para agendamento, gerenciamento e acompanhamento de consultas entre pacientes e enfermeiras, ' +
                    'incluindo serviços, conteúdos educacionais e categorias.'
            )
            .setVersion('1.0')
            .addTag('Autenticação', 'Endpoints para login, registro e gerenciamento de tokens JWT')
            .addTag(
                'Usuários',
                'Gerenciamento de perfis de pacientes, enfermeiras e administradores'
            )
            .addTag('Consultas', 'Agendamento, edição, cancelamento e confirmação de consultas')
            .addTag('Serviços', 'Cadastro e gerenciamento de serviços oferecidos pelas enfermeiras')
            .addTag('Horários', 'Configuração de disponibilidade de horários das enfermeiras')
            .addTag('Categorias', 'Organização e gerenciamento de categorias de serviços')
            .addTag('Conteúdos Educacionais', 'Artigos e materiais educativos para pacientes')
            .addBearerAuth(
                {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    name: 'JWT',
                    description: 'Insira o token JWT obtido no login',
                    in: 'header',
                },
                'JWT-auth'
            )
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('api/docs', app, document, {
            customSiteTitle: 'Gestar+ API Docs',
            customCss: `
                .swagger-ui .topbar { display: none }
                .swagger-ui .info .title { color: #2c3e50; }
            `,
            swaggerOptions: {
                persistAuthorization: true,
                docExpansion: 'none',
                filter: true,
                tagsSorter: 'alpha',
            },
        });
    }

    await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
