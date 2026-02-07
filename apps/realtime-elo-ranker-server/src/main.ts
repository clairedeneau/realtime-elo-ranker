import { NestFactory } from '@nestjs/core';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

const corsOptions = { origin: true };
const validationOptions = { whitelist: true, transform: true };
const apiPrefix = 'api';
const rootExclusions = [{ path: '/', method: RequestMethod.GET }];

async function startServer(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableCors(corsOptions);
  app.useGlobalPipes(new ValidationPipe(validationOptions));
  app.setGlobalPrefix(apiPrefix, { exclude: rootExclusions });

  await app.listen(process.env.PORT ?? 3000);
}

void startServer();
