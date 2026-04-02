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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../prisma/prisma.service");
const encryption_service_1 = require("../../../../common/encryption/encryption.service");
const bcrypt = require("bcrypt");
let UsersService = class UsersService {
    prisma;
    encryption;
    constructor(prisma, encryption) {
        this.prisma = prisma;
        this.encryption = encryption;
    }
    async findAll(role) {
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
    async findById(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
        });
        if (!user)
            throw new common_1.NotFoundException('Usuario no encontrado');
        return {
            ...user,
            identification: this.encryption.tryDecrypt(user.identification),
            phone: this.encryption.tryDecrypt(user.phone),
        };
    }
    async create(data) {
        const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
        if (existing)
            throw new common_1.ConflictException('El correo ya está registrado');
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
    async update(id, data) {
        const { password, ...updateData } = data;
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
    async updateStatus(id, isActive) {
        await this.findById(id);
        return this.prisma.user.update({
            where: { id },
            data: { isActive },
        });
    }
    async updatePassword(id, newPassword) {
        const passwordHash = await bcrypt.hash(newPassword, 12);
        return this.prisma.user.update({
            where: { id },
            data: { passwordHash, refreshToken: null },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        encryption_service_1.EncryptionService])
], UsersService);
//# sourceMappingURL=users.service.js.map