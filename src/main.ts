if (process.env.SENTRY_ENABLED === 'true') {
  import('./common/instrument');
}

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import fastifyStatic from '@fastify/static';
import { join } from 'path';
import * as compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  const config = new DocumentBuilder()
    .setTitle(' Manual Bookmaker Fancy Service ')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe());
  app.register(fastifyStatic, {
    root: join(__dirname, '..', 'public'),
    prefix: '/public/', // Optional: Serve files under /public/
  });
  app.use(compression());
  await app.listen(process.env.SERVER_PORT ?? 3045, '0.0.0.0');
  console.log(`live match service is running on: ${await app.getUrl()}`);
}
bootstrap();
