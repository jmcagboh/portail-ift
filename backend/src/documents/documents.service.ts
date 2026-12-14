import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const ALLOWED = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'video/mp4',
];

const listFields = {
  id: true,
  title: true,
  description: true,
  category: true,
  fileName: true,
  mimeType: true,
  size: true,
  isPublic: true,
  archived: true,
  createdAt: true,
  community: { select: { id: true, name: true } },
  event: { select: { id: true, title: true } },
  convention: { select: { id: true, title: true } },
};

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  findPublic() {
    return this.prisma.document.findMany({
      where: { isPublic: true, archived: false },
      select: listFields,
      orderBy: { createdAt: 'desc' },
    });
  }

  findAll() {
    return this.prisma.document.findMany({ select: listFields, orderBy: { createdAt: 'desc' } });
  }

  async create(file: any, body: any, uploader: string) {
    if (!file) throw new BadRequestException('Aucun fichier reçu');
    if (!ALLOWED.includes(file.mimetype)) {
      throw new BadRequestException('Format non autorisé (PDF, DOCX, XLSX, PPTX, JPG, PNG ou MP4)');
    }
    const title = String(body.title || '').trim();
    if (!title) throw new BadRequestException('Le titre est obligatoire');

    return this.prisma.document.create({
      data: {
        title,
        description: body.description ? String(body.description) : null,
        category: body.category ? String(body.category) : 'Autre',
        fileName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
        mimeType: file.mimetype,
        size: file.size,
        data: new Uint8Array(file.buffer),
        isPublic: body.isPublic === 'true' || body.isPublic === true,
        communityId: body.communityId || null,
        eventId: body.eventId || null,
        conventionId: body.conventionId || null,
        uploadedBy: uploader,
      },
      select: listFields,
    });
  }

  async getFile(id: string, publicOnly: boolean) {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (!doc || (publicOnly && (!doc.isPublic || doc.archived))) {
      throw new NotFoundException('Document introuvable');
    }
    return doc;
  }

  setArchived(id: string, archived: boolean) {
    return this.prisma.document.update({
      where: { id },
      data: { archived: !!archived },
      select: listFields,
    });
  }

  async remove(id: string) {
    await this.prisma.document.delete({ where: { id } });
    return { deleted: true };
  }
}