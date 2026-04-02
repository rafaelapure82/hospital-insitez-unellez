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
exports.AppointmentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
let AppointmentService = class AppointmentService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const { patientId, doctorId, attendingNurseId, avalLetterId, scheduledDate, ...rest } = dto;
        const data = {
            ...rest,
            scheduledDate: new Date(scheduledDate),
            patient: { connect: { id: patientId } },
            doctor: { connect: { id: doctorId } },
        };
        if (attendingNurseId) {
            data.attendingNurse = { connect: { id: attendingNurseId } };
        }
        if (avalLetterId) {
            data.avalLetter = { connect: { id: avalLetterId } };
        }
        return this.prisma.appointment.create({
            data,
            include: { patient: true, doctor: true, attendingNurse: true },
        });
    }
    async findAll(params) {
        const { page, limit, sortBy = 'scheduledDate', sortOrder = 'desc', specialty, status, doctorId, attendingNurseId } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (specialty)
            where.specialty = specialty;
        if (status)
            where.status = status;
        if (doctorId)
            where.doctorId = doctorId;
        if (attendingNurseId)
            where.attendingNurseId = attendingNurseId;
        const [data, total] = await Promise.all([
            this.prisma.appointment.findMany({
                where,
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
                include: { patient: true, doctor: true, attendingNurse: true },
            }),
            this.prisma.appointment.count({ where }),
        ]);
        return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
    }
    async findById(id) {
        const appointment = await this.prisma.appointment.findUnique({
            where: { id },
            include: { patient: true, doctor: true, attendingNurse: true, encounters: true },
        });
        if (!appointment)
            throw new common_1.NotFoundException('Cita no encontrada');
        return appointment;
    }
    async updateStatus(id, status, cancelReason) {
        await this.findById(id);
        return this.prisma.appointment.update({
            where: { id },
            data: { status: status, cancelReason },
        });
    }
    async getDoctorSchedule(doctorId, date) {
        return this.prisma.appointment.findMany({
            where: {
                doctorId,
                scheduledDate: new Date(date),
                status: { notIn: ['CANCELADA', 'NO_ASISTIO'] },
            },
            orderBy: { startTime: 'asc' },
            include: { patient: true },
        });
    }
    async getAvailableSlots(doctorId, date) {
        const schedule = await this.prisma.medicalSchedule.findMany({
            where: { doctorId, isActive: true },
        });
        const booked = await this.getDoctorSchedule(doctorId, date);
        return { schedule, booked };
    }
    async findAvailableDoctorsBySpecialty(specialty, _date) {
        const where = { role: 'MEDICO', isActive: true };
        if (specialty)
            where.specialty = specialty;
        const doctors = await this.prisma.user.findMany({
            where,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                specialty: true,
                avatarUrl: true,
            },
            orderBy: { lastName: 'asc' },
        });
        return doctors;
    }
    async getStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        const [totalAll, completedAll, pendingAll, bySpecialty] = await Promise.all([
            this.prisma.appointment.count(),
            this.prisma.appointment.count({ where: { status: 'COMPLETADA' } }),
            this.prisma.appointment.count({ where: { status: { in: ['PROGRAMADA', 'CONFIRMADA'] } } }),
            this.prisma.appointment.groupBy({
                by: ['specialty'],
                _count: { id: true }
            })
        ]);
        return {
            today: { total: totalAll, completed: completedAll, pending: pendingAll },
            bySpecialty: bySpecialty.map(s => ({ specialty: s.specialty, count: s._count.id }))
        };
    }
};
exports.AppointmentService = AppointmentService;
exports.AppointmentService = AppointmentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AppointmentService);
//# sourceMappingURL=appointment.service.js.map