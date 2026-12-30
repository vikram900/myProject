import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestApplication } from '@nestjs/core';
import { ValidationPipe, ValidationError, HttpException } from '@nestjs/common';
import { join } from 'path';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create<NestApplication>(AppModule);

  const options = new DocumentBuilder()
    .setTitle('Docty-Chat')
    .setDescription('Docty api')
    .setVersion('1.0')
    .addTag('')
    .build();
  app.enableCors({
    origin: "*",
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  });

  app.useWebSocketAdapter(new IoAdapter(app));
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('/api-docs', app, document);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const messages = errors
        
          .map((entity) => entity?.constraints ? Object.values(entity.constraints) : [])
          .flat();
        const message = messages.length > 0 ? messages[0] : 'Validation failed';
        return new HttpException(
          { message, status: 'Error' },
          400,
        );
      },
    }),
  );


  app.useStaticAssets(join(__dirname, '..', 'uploads'), { prefix: '/uploads' });
  await app.listen(3000);

}

bootstrap();

