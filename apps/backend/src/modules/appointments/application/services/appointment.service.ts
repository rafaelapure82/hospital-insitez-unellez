import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import type { CreateAppointmentDto } from '../dtos/appointment.dto';
import type { PaginationParams } from '@hospital-insitez/shared-types';

@Injectable()
export class AppointmentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto) {
    const { patientId, doctorId, attendingNurseId, avalLetterId, scheduledDate, ...rest } = dto as any;

    const data: any = {
      ...rest,
      scheduledDate: new Date(scheduledDate),
      patient:  { connect: { id: patientId } },
      doctor:   { connect: { id: doctorId } },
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

  async findAll(params: PaginationParams & { specialty?: string; status?: string; doctorId?: string; attendingNurseId?: string }) {
    const { page, limit, sortBy = 'scheduledDate', sortOrder = 'desc', specialty, status, doctorId, attendingNurseId } = params;
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};
    if (specialty) where.specialty = specialty;
    if (status) where.status = status;
    if (doctorId) where.doctorId = doctorId;
    if (attendingNurseId) where.attendingNurseId = attendingNurseId;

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

  async findById(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { patient: true, doctor: true, attendingNurse: true, encounters: true },
    });
    if (!appointment) throw new NotFoundException('Cita no encontrada');
    return appointment;
  }

  async updateStatus(id: string, status: string, cancelReason?: string) {
    await this.findById(id);
    return this.prisma.appointment.update({
      where: { id },
      data: { status: status as never, cancelReason },
    });
  }

  async getDoctorSchedule(doctorId: string, date: string) {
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

  async getAvailableSlots(doctorId: string, date: string) {
    const schedule = await this.prisma.medicalSchedule.findMany({
      where: { doctorId, isActive: true },
    });
    const booked = await this.getDoctorSchedule(doctorId, date);
    return { schedule, booked };
  }

  async findAvailableDoctorsBySpecialty(specialty: string, _date: string) {
    const where: any = { role: 'MEDICO', isActive: true };
    if (specialty) where.specialty = specialty;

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
}
