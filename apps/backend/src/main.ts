import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { WinstonLogger } from './shared-kernel/logging/winston-logger';

async function bootstrap() {
  const logger = new WinstonLogger();
  const app = await NestFactory.create(AppModule, {
    logger,
  });

  // Enable Shutdown Hooks for graceful SIGTERM handling
  app.enableShutdownHooks();

  // Production Environment Safeguards
  if (process.env.NODE_ENV === 'production') {
    const defaultSecret = 'super-secret-access-key-rotate-in-production-use-256-bit';
    if (process.env.JWT_ACCESS_SECRET === defaultSecret) {
      logger.warn(
        'WARNING: Default JWT_ACCESS_SECRET detected in production! Ensure secrets are rotated before live traffic.',
        'SecurityValidation',
      );
    }
  }

  // Global Prefix
  app.setGlobalPrefix('api/v1');

  // Input Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // CORS Configurations
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin) return callback(null, true);
      const isAllowed =
        process.env.NODE_ENV !== 'production' ||
        origin.includes('localhost') ||
        origin.includes('complyos.com');
      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders:
      'Content-Type,Accept,Authorization,X-Tenant-ID,X-User-ID,Idempotency-Key,x-tenant-id,x-user-id',
  });

  // Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('ComplyOS Enterprise API')
    .setDescription('The practice management CRM operating system API contract reference.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`Application is running on: http://localhost:${port}/api/v1`, 'Bootstrap');
  logger.log(`API documentation available at: http://localhost:${port}/api/docs`, 'Bootstrap');
}

bootstrap();
