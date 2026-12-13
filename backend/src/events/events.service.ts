import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const withCounts = <T extends { _count: { eventParticipants: number } }>(event: T) => ({
  ...event,
  _count: { registrations: event._count.eventParticipants },
});

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const events = await this.prisma.event.findMany({
      include: { community: true, _count: { select: { eventParticipants: true } } },
      orderBy: { startsAt: 'asc' },
    });
    return events.map(withCounts);
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { community: true, _count: { select: { eventParticipants: true } } },
    });
    if (!event) throw new NotFoundException('Événement introuvable');
    return withCounts(event);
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
      this.prisma.eventParticipant.deleteMany({ where: { eventId: id } }),
      this.prisma.registration.deleteMany({ where: { eventId: id } }),
      this.prisma.report.deleteMany({ where: { eventId: id } }),
      this.prisma.event.delete({ where: { id } }),
    ]);
    return { deleted: true };
  }
}