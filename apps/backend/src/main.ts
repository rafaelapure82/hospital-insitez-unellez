import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Global prefix
  const apiPrefix = configService.get<string>('API_PREFIX', 'api/v1');
  app.setGlobalPrefix(apiPrefix);

  // CORS
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGINS', 'http://localhost:5173').split(','),
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger documentation
  if (configService.get<string>('SWAGGER_ENABLED', 'true') === 'true') {
    const config = new DocumentBuilder()
      .setTitle('INSITEZ - Sistema de Gestión Hospitalaria')
      .setDescription('API del Sistema de Gestión Hospitalaria INSITEZ - UNELLEZ VPDR')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Autenticación y autorización')
      .addTag('patients', 'Gestión de pacientes')
      .addTag('appointments', 'Citas y consultas')
      .addTag('emergency', 'Emergencias')
      .addTag('observation', 'Sala de observación')
      .addTag('hospitalization', 'Hospitalización y cirugías')
      .addTag('pharmacy', 'Farmacia')
      .addTag('laboratory', 'Laboratorio')
      .addTag('administrative', 'Gestión administrativa')
      .addTag('audit', 'Auditoría')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  const port = configService.get<number>('BACKEND_PORT', 3000);
  await app.listen(port);
}

bootstrap();
// Trigger Config Reload
