import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ParticipantsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.participant.findMany({
      include: { _count: { select: { eventParticipants: true } } },
      orderBy: { lastName: 'asc' },
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    organization?: string;
    profession?: string;
    consent?: boolean;
    eventId?: string;
  }) {
    let participant;
    try {
      participant = await this.prisma.participant.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email || null,
          phone: data.phone || null,
          organization: data.organization || null,
          profession: data.profession || null,
          consent: data.consent !== false,
        },
      });
    } catch {
      throw new ConflictException('Un participant avec cet email existe déjà');
    }
    if (data.eventId) {
      await this.prisma.eventParticipant.create({
        data: { eventId: data.eventId, participantId: participant.id },
      });
    }
    return participant;
  }

  async remove(id: string) {
    await this.prisma.$transaction([
      this.prisma.eventParticipant.deleteMany({ where: { participantId: id } }),
      this.prisma.participant.delete({ where: { id } }),
    ]);
    return { deleted: true };
  }

  findByEvent(eventId: string) {
    return this.prisma.eventParticipant.findMany({
      where: { eventId },
      include: { participant: true },
      orderBy: { participant: { lastName: 'asc' } },
    });
  }

  async enroll(eventId: string, participantId: string) {
    try {
      return await this.prisma.eventParticipant.create({ data: { eventId, participantId } });
    } catch {
      throw new ConflictException('Déjà inscrit à cet événement');
    }
  }

  setAttendance(eventId: string, participantId: string, attended: boolean) {
    return this.prisma.eventParticipant.update({
      where: { eventId_participantId: { eventId, participantId } },
      data: { attended: !!attended },
    });
  }

  unenroll(eventId: string, participantId: string) {
    return this.prisma.eventParticipant.deleteMany({ where: { eventId, participantId } });
  }
}