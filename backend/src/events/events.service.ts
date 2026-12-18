import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const withCounts = <T extends { _count: { eventParticipants: number } }>(event: T) => ({
  ...event,
  _count: { registrations: event._count.eventParticipants },
});

@Injectable()
export class EventsService {
  private hits = new Map<string, number[]>();

  constructor(private prisma: PrismaService) {}

  private tooMany(ip: string): boolean {
    const now = Date.now();
    const recent = (this.hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
    if (recent.length >= 20) {
      this.hits.set(ip, recent);
      return true;
    }
    recent.push(now);
    this.hits.set(ip, recent);
    return false;
  }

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
    registrationOpen?: boolean;
    imageId?: string;
  }) {
    return this.prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        location: data.location,
        startsAt: new Date(data.startsAt),
        communityId: data.communityId,
        capacity: data.capacity ? Number(data.capacity) : null,
        registrationOpen: data.registrationOpen !== false,
        imageId: data.imageId || null,
        status: 'PUBLISHED',
      },
    });
  }

  setRegistration(id: string, open: boolean) {
    return this.prisma.event.update({ where: { id }, data: { registrationOpen: !!open } });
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

  async signup(eventId: string, body: any, ip: string) {
    if (body.website) return { ok: true };
    if (this.tooMany(ip)) {
      throw new HttpException('Trop de tentatives, réessayez dans quelques minutes', HttpStatus.TOO_MANY_REQUESTS);
    }

    const firstName = String(body.firstName || '').trim().slice(0, 80);
    const lastName = String(body.lastName || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
    const phone = body.phone ? String(body.phone).trim().slice(0, 40) : null;
    const organization = body.organization ? String(body.organization).trim().slice(0, 120) : null;

    if (!firstName || !lastName) throw new BadRequestException('Nom et prénom requis');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException('Adresse email invalide');
    if (body.consent !== true) throw new BadRequestException('Le consentement est obligatoire');

    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { eventParticipants: true } } },
    });
    if (!event || !event.registrationOpen || event.status === 'CANCELLED') {
      throw new BadRequestException('Les inscriptions ne sont pas ouvertes pour cet événement');
    }
    if (event.startsAt < new Date()) throw new BadRequestException('Cet événement est terminé');
    if (event.capacity && event._count.eventParticipants >= event.capacity) {
      throw new BadRequestException('Événement complet');
    }

    let participant = await this.prisma.participant.findUnique({ where: { email } });
    if (!participant) {
      participant = await this.prisma.participant.create({
        data: { firstName, lastName, email, phone, organization, consent: true },
      });
    }

    await this.prisma.eventParticipant.upsert({
      where: { eventId_participantId: { eventId, participantId: participant.id } },
      update: {},
      create: { eventId, participantId: participant.id },
    });
    return { ok: true };
  }
}