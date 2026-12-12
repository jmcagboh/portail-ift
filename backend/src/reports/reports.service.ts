import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  findPublished() {
    return this.prisma.report.findMany({
      where: { status: 'VALIDATED' },
      include: { event: { include: { community: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findPending() {
    return this.prisma.report.findMany({
      where: { status: 'PENDING' },
      include: { event: { include: { community: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(data: {
    eventId: string;
    content: string;
    participantsCount: number;
    youthReached: number;
  }) {
    const event = await this.prisma.event.findUnique({ where: { id: data.eventId } });
    if (!event) throw new NotFoundException('Événement introuvable');

    const existing = await this.prisma.report.findUnique({ where: { eventId: data.eventId } });
    if (existing) throw new ConflictException('Un compte rendu existe déjà pour cet événement');

    const [report] = await this.prisma.$transaction([
      this.prisma.report.create({
        data: {
          eventId: data.eventId,
          content: data.content,
          participantsCount: Number(data.participantsCount) || 0,
        },
      }),
      this.prisma.event.update({
        where: { id: data.eventId },
        data: { youthReached: Number(data.youthReached) || 0, status: 'DONE' },
      }),
    ]);
    return report;
  }

  setStatus(id: string, status: 'VALIDATED' | 'REJECTED') {
    return this.prisma.report.update({
      where: { id },
      data: { status, validatedAt: status === 'VALIDATED' ? new Date() : null },
    });
  }
}