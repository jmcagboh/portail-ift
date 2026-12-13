import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

const ROLES = ['ADMIN', 'GESTIONNAIRE', 'COMMUNITY_MANAGER'];
const publicFields = { id: true, email: true, fullName: true, role: true, createdAt: true };

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({ select: publicFields, orderBy: { createdAt: 'desc' } });
  }

  async create(data: { email: string; fullName: string; password: string; role: string }) {
    if (!data.email || !data.fullName || !data.password || data.password.length < 8) {
      throw new BadRequestException('Nom, email et mot de passe (8 caractères minimum) requis');
    }
    if (!ROLES.includes(data.role)) throw new BadRequestException('Rôle invalide');

    const exists = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (exists) throw new ConflictException('Email déjà utilisé');

    return this.prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName,
        role: data.role as any,
        passwordHash: await bcrypt.hash(data.password, 10),
      },
      select: publicFields,
    });
  }

  async remove(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new BadRequestException('Vous ne pouvez pas supprimer votre propre compte');
    }
    await this.prisma.$transaction([
      this.prisma.registration.deleteMany({ where: { userId: id } }),
      this.prisma.user.delete({ where: { id } }),
    ]);
    return { deleted: true };
  }
}