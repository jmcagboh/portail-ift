import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED'];

@Injectable()
export class FeedbackService {
  private hits = new Map<string, number[]>();

  constructor(private prisma: PrismaService) {}

  private tooMany(ip: string): boolean {
    const now = Date.now();
    const recent = (this.hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
    if (recent.length >= 5) {
      this.hits.set(ip, recent);
      return true;
    }
    recent.push(now);
    this.hits.set(ip, recent);
    return false;
  }

  private clean(value: any, max: number): string | null {
    const text = value ? String(value).trim().slice(0, max) : '';
    return text || null;
  }

  async create(body: any, ip: string) {
    if (body.website) return { reference: 'OK' };
    if (this.tooMany(ip)) {
      throw new HttpException('Trop d envois, réessayez dans quelques minutes', HttpStatus.TOO_MANY_REQUESTS);
    }

    const subject = this.clean(body.subject, 140);
    const message = this.clean(body.message, 4000);
    if (!subject || subject.length < 3) throw new BadRequestException('Objet requis (3 caractères minimum)');
    if (!message || message.length < 10) throw new BadRequestException('Message trop court (10 caractères minimum)');

    const email = this.clean(body.contactEmail, 160)?.toLowerCase() || null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Adresse email invalide');
    }
    if (email && body.consent !== true) {
      throw new BadRequestException('Le consentement est requis pour être recontacté');
    }

    const item = await this.prisma.feedback.create({
      data: {
        type: body.type === 'COMPLAINT' ? 'COMPLAINT' : 'SUGGESTION',
        subject,
        message,
        about: this.clean(body.about, 160),
        contactName: this.clean(body.contactName, 100),
        contactEmail: email,
      },
    });
    return { reference: item.id.slice(0, 8).toUpperCase() };
  }

  findAll() {
    return this.prisma.feedback.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async summary() {
    return { newCount: await this.prisma.feedback.count({ where: { status: 'NEW' } }) };
  }

  update(id: string, body: any) {
    const data: any = {};
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) throw new BadRequestException('Statut invalide');
      data.status = body.status;
    }
    if (body.adminNote !== undefined) data.adminNote = this.clean(body.adminNote, 2000);
    return this.prisma.feedback.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.prisma.feedback.delete({ where: { id } });
    return { deleted: true };
  }
}