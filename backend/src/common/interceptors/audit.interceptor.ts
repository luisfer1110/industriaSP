import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common'
import { Observable } from 'rxjs'
import { tap, catchError } from 'rxjs/operators'
import * as fs from 'fs'
import * as path from 'path'

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private logFile: string

  constructor() {
    const logDir = path.resolve(process.cwd(), 'logs')
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true })
    }
    this.logFile = path.join(logDir, 'audit.log')
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const httpCtx = context.switchToHttp()
    const req = httpCtx.getRequest<any>()
    const method: string = (req?.method ?? '').toUpperCase()
    const url: string = req?.originalUrl ?? req?.url ?? ''

    // Solo auditamos acciones de escritura
    const shouldLog = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)
    if (!shouldLog) {
      return next.handle()
    }

    const user = req?.user ?? {}
    const userId = user?.sub ?? user?.id ?? null
    const ip = req?.ip ?? req?.headers?.['x-forwarded-for'] ?? req?.socket?.remoteAddress ?? null
    const requestBody = sanitizeBody(req?.body)

    const startedAt = new Date().toISOString()

    return next.handle().pipe(
      tap((responseBody) => {
        const finishedAt = new Date().toISOString()
        const entry = {
          level: 'info',
          startedAt,
          finishedAt,
          method,
          url,
          ip,
          userId,
          requestBody,
          responseBody: summarizeResponse(responseBody),
        }
        appendLog(this.logFile, entry)
      }),
      catchError((err) => {
        const finishedAt = new Date().toISOString()
        const entry = {
          level: 'error',
          startedAt,
          finishedAt,
          method,
          url,
          ip,
          userId,
          requestBody,
          error: summarizeError(err),
        }
        appendLog(this.logFile, entry)
        throw err
      }),
    )
  }
}

function appendLog(file: string, data: unknown) {
  try {
    fs.appendFileSync(file, JSON.stringify(data) + '\n', { encoding: 'utf-8' })
  } catch (e) {
    // En caso de error de escritura, evitamos romper el flujo de la API
    console.error('Audit log write error:', e)
  }
}

function sanitizeBody(body: any) {
  if (!body || typeof body !== 'object') return body
  const clone = { ...body }
  // Remover potenciales campos sensibles
  for (const key of Object.keys(clone)) {
    if (['password', 'contrasena', 'token', 'access_token', 'refresh_token'].includes(key)) {
      clone[key] = '[REDACTED]'
    }
  }
  return clone
}

function summarizeResponse(res: any) {
  if (res == null) return null
  // Si la respuesta es muy grande, resumimos
  try {
    const str = JSON.stringify(res)
    if (str.length > 2000) {
      return { summary: 'Large response', length: str.length }
    }
    return res
  } catch {
    return '[Non-serializable response]'
  }
}

function summarizeError(err: any) {
  if (!err) return null
  return {
    message: err?.message ?? String(err),
    name: err?.name,
    status: err?.status ?? err?.statusCode,
    stack: err?.stack ? String(err.stack).split('\n').slice(0, 3).join('\n') : undefined,
  }
}