import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../services/audit.service';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private auditService: AuditService,
    private reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, user, body, params, query } = request;
    const ipAddress = request.ip || request.connection.remoteAddress;
    const userAgent = request.get('user-agent');

    // Determinar la acción y entidad basándose en el método HTTP y la URL
    const action = this.getActionFromMethod(method);
    const entity = this.getEntityFromUrl(url);

    return next.handle().pipe(
      tap({
        next: async (data) => {
          // Solo registrar si hay un usuario autenticado
          if (user) {
            const entityId = params?.id || data?.id || body?.id;

            try {
              await this.auditService.log({
                userId: user.id,
                action,
                entity,
                entityId,
                metadata: {
                  method,
                  url,
                  body: this.sanitizeBody(body),
                  params,
                  query,
                },
                ipAddress,
                userAgent,
              });
            } catch (error) {
              // No interrumpir la operación si falla la auditoría
              console.error('Error al registrar auditoría:', error);
            }
          }
        },
        error: async (error) => {
          // Registrar errores también
          if (user) {
            try {
              await this.auditService.log({
                userId: user.id,
                action: `${action}_FAILED`,
                entity,
                metadata: {
                  method,
                  url,
                  error: error.message,
                  body: this.sanitizeBody(body),
                },
                ipAddress,
                userAgent,
              });
            } catch (auditError) {
              console.error('Error al registrar auditoría de error:', auditError);
            }
          }
        },
      }),
    );
  }

  private getActionFromMethod(method: string): string {
    const actions: Record<string, string> = {
      GET: 'READ',
      POST: 'CREATE',
      PUT: 'UPDATE',
      PATCH: 'UPDATE',
      DELETE: 'DELETE',
    };
    return actions[method] || method;
  }

  private getEntityFromUrl(url: string): string | undefined {
    // Extraer el nombre de la entidad de la URL
    // Ej: /api/v1/clients/123 -> clients
    const parts = url.split('/');
    const apiIndex = parts.findIndex((part) => part === 'api');
    if (apiIndex >= 0 && parts[apiIndex + 2]) {
      return parts[apiIndex + 2]; // La parte después de /api/v1/
    }
    return undefined;
  }

  private sanitizeBody(body: any): any {
    if (!body) return body;

    // Crear una copia del body sin campos sensibles
    const sanitized = { ...body };
    delete sanitized.password;
    delete sanitized.oldPassword;
    delete sanitized.newPassword;
    delete sanitized.confirmPassword;

    return sanitized;
  }
}

