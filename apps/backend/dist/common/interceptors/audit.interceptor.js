"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../prisma/prisma.service");
let AuditInterceptor = class AuditInterceptor {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const method = request.method;
        const url = request.url;
        const ip = request.ip;
        const userAgent = request.headers['user-agent'];
        const action = this.mapMethodToAction(method);
        return next.handle().pipe((0, operators_1.tap)(async () => {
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
            }
            catch {
            }
        }));
    }
    mapMethodToAction(method) {
        const map = {
            GET: 'READ',
            POST: 'CREATE',
            PUT: 'UPDATE',
            PATCH: 'UPDATE',
            DELETE: 'DELETE',
        };
        return map[method] ?? 'READ';
    }
    extractEntityType(url) {
        const segments = url.split('/').filter(Boolean);
        return segments.find((s) => !['api', 'v1'].includes(s)) ?? 'unknown';
    }
    extractEntityId(url) {
        const segments = url.split('/').filter(Boolean);
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return segments.find((s) => uuidRegex.test(s)) ?? null;
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map