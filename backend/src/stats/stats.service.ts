import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  private months(count = 6): string[] {
    const now = new Date();
    const keys: string[] = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      keys.push(d.getFullYear() + '-' + d.getMonth());
    }
    return keys;
  }

  private bucket(items: { date: Date; value?: number }[], months: string[]): number[] {
    const totals: Record<string, number> = {};
    months.forEach((m) => (totals[m] = 0));
    items.forEach((it) => {
      const key = it.date.getFullYear() + '-' + it.date.getMonth();
      if (key in totals) totals[key] += it.value ?? 1;
    });
    return months.map((m) => totals[m]);
  }

  async getStats() {
    const now = new Date();
    const months = this.months();
    const windowStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [communities, events, enrollments, participants, validated, pending, conventions] =
      await Promise.all([
        this.prisma.community.findMany({ select: { id: true, name: true, domain: true, createdAt: true } }),
        this.prisma.event.findMany({
          select: {
            id: true,
            title: true,
            location: true,
            startsAt: true,
            youthReached: true,
            communityId: true,
            community: { select: { name: true } },
          },
          orderBy: { startsAt: 'asc' },
        }),
        this.prisma.eventParticipant.findMany({ select: { eventId: true, attended: true, createdAt: true } }),
        this.prisma.participant.count(),
        this.prisma.report.count({ where: { status: 'VALIDATED' } }),
        this.prisma.report.count({ where: { status: 'PENDING' } }),
        this.prisma.convention.findMany({ select: { expiresAt: true } }),
      ]);

    const attended = enrollments.filter((e) => e.attended).length;
    const youth = events.reduce((sum, e) => sum + (e.youthReached || 0), 0);
    const conventionsActive = conventions.filter((c) => !c.expiresAt || c.expiresAt > now).length;

    const createdBefore = communities.filter((c) => c.createdAt < windowStart).length;
    const newPerMonth = this.bucket(communities.map((c) => ({ date: c.createdAt })), months);
    let running = createdBefore;
    const communitySeries = newPerMonth.map((n) => (running += n));

    const perCommunity = communities.map((c) => {
      const own = events.filter((e) => e.communityId === c.id);
      const ids = new Set(own.map((e) => e.id));
      return {
        id: c.id,
        name: c.name,
        domain: c.domain,
        events: own.length,
        registrations: enrollments.filter((e) => ids.has(e.eventId)).length,
        youth: own.reduce((sum, e) => sum + (e.youthReached || 0), 0),
      };
    });

    return {
      totals: {
        communities: communities.length,
        events: events.length,
        participants,
        registrations: enrollments.length,
        attended,
        attendanceRate: enrollments.length ? Math.round((attended * 100) / enrollments.length) : 0,
        youth,
        conventionsActive,
        reportsValidated: validated,
        reportsPending: pending,
      },
      series: {
        communities: communitySeries,
        events: this.bucket(events.map((e) => ({ date: e.startsAt })), months),
        participants: this.bucket(enrollments.map((e) => ({ date: e.createdAt })), months),
        youth: this.bucket(events.map((e) => ({ date: e.startsAt, value: e.youthReached || 0 })), months),
      },
      communities: perCommunity,
      upcoming: events
        .filter((e) => e.startsAt > now)
        .slice(0, 3)
        .map((e) => ({
          id: e.id,
          title: e.title,
          startsAt: e.startsAt,
          location: e.location,
          community: e.community?.name,
        })),
    };
  }

  async getActivity() {
    const [enrollments, reports, events, conventions] = await Promise.all([
      this.prisma.eventParticipant.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { participant: true, event: true },
      }),
      this.prisma.report.findMany({ take: 4, orderBy: { createdAt: 'desc' }, include: { event: true } }),
      this.prisma.event.findMany({ take: 4, orderBy: { createdAt: 'desc' }, include: { community: true } }),
      this.prisma.convention.findMany({ take: 3, orderBy: { createdAt: 'desc' } }),
    ]);

    const label: Record<string, string> = { VALIDATED: 'validé', PENDING: 'en attente', REJECTED: 'rejeté' };

    const items = [
      ...enrollments.map((e) => ({
        type: 'participant',
        text: e.participant.firstName + ' ' + e.participant.lastName + ' inscrit à ' + e.event.title,
        at: e.createdAt,
      })),
      ...reports.map((r) => ({
        type: 'report',
        text: 'Compte rendu ' + (label[r.status] || r.status) + ' : ' + r.event.title,
        at: r.createdAt,
      })),
      ...events.map((e) => ({
        type: 'event',
        text: 'Événement créé : ' + e.title + ' (' + e.community.name + ')',
        at: e.createdAt,
      })),
      ...conventions.map((c) => ({
        type: 'convention',
        text: 'Convention enregistrée : ' + c.title,
        at: c.createdAt,
      })),
    ];

    return items.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 8);
  }
}