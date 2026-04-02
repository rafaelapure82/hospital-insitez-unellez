import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuditAction } from '@hospital-insitez/shared-types';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const method = request.method;
    const url = request.url;
    const ip = request.ip;
    const userAgent = request.headers['user-agent'];

    const action = this.mapMethodToAction(method);

    return next.handle().pipe(
      tap(async () => {
        try {
          await this.prisma.auditLog.create({
            data: {
              userId: user?.id ?? null,
              action,
              entityType: this.extractEntityType(url),
              entityId: this.extractEntityId(url),
              description: `${method} ${url}`,
              metadata: {
                method,
                url,
                statusCode: context.switchToHttp().getResponse().statusCode,
              },
              ipAddress: ip,
              userAgent: userAgent ?? null,
            },
          });
        } catch {
          // Audit logging should not break the request
        }
      }),
    );
  }

  private mapMethodToAction(method: string): AuditAction {
    const map: Record<string, AuditAction> = {
      GET: 'READ' as AuditAction,
      POST: 'CREATE' as AuditAction,
      PUT: 'UPDATE' as AuditAction,
      PATCH: 'UPDATE' as AuditAction,
      DELETE: 'DELETE' as AuditAction,
    };
    return map[method] ?? ('READ' as AuditAction);
  }

  private extractEntityType(url: string): string {
    const segments = url.split('/').filter(Boolean);
    // Skip 'api' and 'v1' prefixes
    return segments.find((s) => !['api', 'v1'].includes(s)) ?? 'unknown';
  }

  private extractEntityId(url: string): string | null {
    const segments = url.split('/').filter(Boolean);
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return segments.find((s) => uuidRegex.test(s)) ?? null;
  }
}
