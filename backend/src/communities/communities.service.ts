import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommunitiesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.community.findMany({
      include: { _count: { select: { events: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const c = await this.prisma.community.findUnique({
      where: { id },
      include: { events: { orderBy: { startsAt: 'desc' } }, conventions: true },
    });
    if (!c) throw new NotFoundException('Communauté introuvable');
    return c;
  }

  create(data: { name: string; description: string; domain?: string; contactEmail?: string }) {
    return this.prisma.community.create({ data });
  }

  update(id: string, data: Partial<{ name: string; description: string; domain: string; contactEmail: string }>) {
    return this.prisma.community.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.community.delete({ where: { id } });
  }
}