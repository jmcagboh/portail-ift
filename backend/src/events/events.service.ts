import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.event.findMany({
      include: { community: true, _count: { select: { registrations: true } } },
      orderBy: { startsAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { community: true, _count: { select: { registrations: true } } },
    });
    if (!event) throw new NotFoundException('Événement introuvable');
    return event;
  }

  create(data: {
    title: string;
    description: string;
    location: string;
    startsAt: string;
    communityId: string;
    capacity?: number;
  }) {
    return this.prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        location: data.location,
        startsAt: new Date(data.startsAt),
        communityId: data.communityId,
        capacity: data.capacity ? Number(data.capacity) : null,
        status: 'PUBLISHED',
      },
    });
  }

  async remove(id: string) {
    await this.prisma.$transaction([
      this.prisma.registration.deleteMany({ where: { eventId: id } }),
      this.prisma.report.deleteMany({ where: { eventId: id } }),
      this.prisma.event.delete({ where: { id } }),
    ]);
    return { deleted: true };
  }

  async register(eventId: string, userId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { registrations: true } } },
    });
    if (!event) throw new NotFoundException('Événement introuvable');
    if (event.capacity && event._count.registrations >= event.capacity) {
      throw new BadRequestException('Événement complet');
    }
    try {
      return await this.prisma.registration.create({ data: { eventId, userId } });
    } catch {
      throw new ConflictException('Déjà inscrit');
    }
  }

  unregister(eventId: string, userId: string) {
    return this.prisma.registration.deleteMany({ where: { eventId, userId } });
  }

  myRegistrations(userId: string) {
    return this.prisma.registration.findMany({
      where: { userId },
      select: { eventId: true },
    });
  }
}