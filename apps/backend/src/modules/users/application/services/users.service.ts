import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { EncryptionService } from '@common/encryption/encryption.service';
import { Role, Specialty } from '@hospital-insitez/database';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  async findAll(role?: Role) {
    const users = await this.prisma.user.findMany({
      where: role ? { role } : {},
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        identification: true,
        phone: true,
        avatarUrl: true,
        specialty: true,
        createdAt: true,
      },
    });

    return users.map(user => ({
      ...user,
      identification: this.encryption.tryDecrypt(user.identification),
      phone: this.encryption.tryDecrypt(user.phone),
    }));
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) throw new NotFoundException('Usuario no encontrado');

    return {
      ...user,
      identification: this.encryption.tryDecrypt(user.identification),
      phone: this.encryption.tryDecrypt(user.phone),
    };
  }

  async create(data: {
    email: string;
    password?: string;
    firstName: string;
    lastName: string;
    role: Role;
    identification?: string;
    phone?: string;
    specialty?: Specialty;
  }) {
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new ConflictException('El correo ya está registrado');

    const passwordHash = await bcrypt.hash(data.password || 'Insitez2024!', 12);

    const { password, ...createData } = data;

    return this.prisma.user.create({
      data: {
        ...createData,
        passwordHash,
        specialty: data.specialty || null,
        identification: data.identification ? this.encryption.encrypt(data.identification) : null,
        phone: data.phone ? this.encryption.encrypt(data.phone) : null,
      },
    });
  }

  async update(id: string, data: {
    firstName?: string;
    lastName?: string;
    role?: Role;
    identification?: string;
    phone?: string;
    avatarUrl?: string;
    specialty?: Specialty;
    isActive?: boolean;
  }) {
    const { password, ...updateData } = data as any;

    return this.prisma.user.update({
      where: { id },
      data: {
        ...updateData,
        specialty: data.specialty || (data.specialty === null ? null : undefined),
        identification: data.identification === null ? null : (data.identification ? this.encryption.encrypt(data.identification) : undefined),
        phone: data.phone === null ? null : (data.phone ? this.encryption.encrypt(data.phone) : undefined),
      },
    });
  }

  async updateStatus(id: string, isActive: boolean) {
    await this.findById(id);
    return this.prisma.user.update({
      where: { id },
      data: { isActive },
    });
  }

  async updatePassword(id: string, newPassword: string) {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    return this.prisma.user.update({
      where: { id },
      data: { passwordHash, refreshToken: null },
    });
  }
}
