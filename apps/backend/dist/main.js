"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const apiPrefix = configService.get('API_PREFIX', 'api/v1');
    app.setGlobalPrefix(apiPrefix);
    app.enableCors({
        origin: configService.get('CORS_ORIGINS', 'http://localhost:5173').split(','),
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    if (configService.get('SWAGGER_ENABLED', 'true') === 'true') {
        const config = new swagger_1.DocumentBuilder()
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
        const document = swagger_1.SwaggerModule.createDocument(app, config);
        swagger_1.SwaggerModule.setup('docs', app, document);
    }
    const port = configService.get('BACKEND_PORT', 3000);
    await app.listen(port);
}
bootstrap();
//# sourceMappingURL=main.js.map