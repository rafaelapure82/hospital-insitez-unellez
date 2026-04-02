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
exports.LaboratoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const events_gateway_1 = require("../../../websockets/events.gateway");
let LaboratoryService = class LaboratoryService {
    prisma;
    eventsGateway;
    constructor(prisma, eventsGateway) {
        this.prisma = prisma;
        this.eventsGateway = eventsGateway;
    }
    async createOrder(data) {
        const orderNumber = await this.generateOrderNumber();
        const isSpecialized = ['ESPECIALIZADO', 'MARCADORES_TUMORALES', 'HORMONAS', 'FERTILIDAD'].includes(data.category);
        const estimatedDays = isSpecialized ? 15 : 3;
        const estimatedResultDate = new Date();
        estimatedResultDate.setDate(estimatedResultDate.getDate() + estimatedDays);
        return this.prisma.labOrder.create({
            data: {
                ...data,
                category: data.category,
                orderNumber,
                examTypes: data.examTypes,
                estimatedResultDate,
            },
            include: { patient: true, orderingDoctor: true },
        });
    }
    async recordSampleCollection(orderId) {
        return this.prisma.labOrder.update({
            where: { id: orderId },
            data: { status: 'MUESTRA_TOMADA', sampleCollectedAt: new Date() },
        });
    }
    async addResults(orderId, results) {
        const order = await this.prisma.labOrder.findUnique({ where: { id: orderId } });
        if (!order)
            throw new common_1.NotFoundException('Orden no encontrada');
        await this.prisma.labResult.createMany({
            data: results.map((r) => ({ ...r, labOrderId: orderId })),
        });
        await this.prisma.labOrder.update({
            where: { id: orderId },
            data: { status: 'COMPLETADO', completedAt: new Date() },
        });
        const updatedOrder = await this.prisma.labOrder.findUnique({
            where: { id: orderId },
            include: { results: true, patient: true, orderingDoctor: true },
        });
        if (updatedOrder?.status === 'COMPLETADO') {
            this.eventsGateway.emitLabOrderUpdated(updatedOrder);
        }
        return updatedOrder;
    }
    async findByPatient(patientId) {
        return this.prisma.labOrder.findMany({
            where: { patientId },
            include: { results: true, orderingDoctor: { select: { firstName: true, lastName: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findPendingOrders() {
        return this.prisma.labOrder.findMany({
            where: { status: { in: ['SOLICITADO', 'MUESTRA_TOMADA', 'EN_PROCESO'] } },
            include: {
                patient: true,
                orderingDoctor: { select: { firstName: true, lastName: true } }
            },
            orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
        });
    }
    async getStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [total, pending, completed, byCategory] = await Promise.all([
            this.prisma.labOrder.count(),
            this.prisma.labOrder.count({ where: { status: { not: 'COMPLETADO' } } }),
            this.prisma.labOrder.count({ where: { status: 'COMPLETADO' } }),
            this.prisma.labOrder.groupBy({
                by: ['category'],
                _count: { id: true }
            })
        ]);
        return {
            summary: { total, pending, completed },
            byCategory: byCategory.map(c => ({ category: c.category, count: c._count.id }))
        };
    }
    async generateOrderNumber() {
        const date = new Date();
        const prefix = `LAB-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
        const count = await this.prisma.labOrder.count({
            where: { orderNumber: { startsWith: prefix } },
        });
        return `${prefix}-${String(count + 1).padStart(4, '0')}`;
    }
};
exports.LaboratoryService = LaboratoryService;
exports.LaboratoryService = LaboratoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        events_gateway_1.EventsGateway])
], LaboratoryService);
//# sourceMappingURL=laboratory.service.js.map