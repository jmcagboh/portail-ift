import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConventionsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.convention.findMany({
      include: { community: true },
      orderBy: { signedAt: 'desc' },
    });
  }

  create(data: {
    title: string;
    partner: string;
    description?: string;
    signedAt: string;
    expiresAt?: string;
    documentUrl?: string;
    communityId: string;
  }) {
    return this.prisma.convention.create({
      data: {
        title: data.title,
        partner: data.partner,
        description: data.description || null,
        signedAt: new Date(data.signedAt),
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        documentUrl: data.documentUrl || null,
        communityId: data.communityId,
        status: 'ACTIVE',
      },
    });
  }

  remove(id: string) {
    return this.prisma.convention.delete({ where: { id } });
  }
}