import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import helmet from 'helmet'
import { ValidationPipe } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { AuditInterceptor } from './common/interceptors/audit.interceptor'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // Seguridad y CORS
  app.use(helmet())
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })

  // Pipes globales de validación
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  // Interceptor global de auditoría
  app.useGlobalInterceptors(new AuditInterceptor())

  // Swagger
  const config = new DocumentBuilder()
    .setTitle(process.env.SWAGGER_API_TITLE ?? 'IndustriaSP API')
    .setDescription(process.env.SWAGGER_API_DESC ?? 'API centralizada (Nest.js) para web y app')
    .setVersion(process.env.SWAGGER_API_VERSION ?? '1.0.0')
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('docs', app, document)

  const port = Number(process.env.PORT ?? 3001)
  await app.listen(port)
  console.log(`API IndustriaSP corriendo en http://localhost:${port}`)
  console.log(`Swagger disponible en http://localhost:${port}/docs`)
}
bootstrap()
