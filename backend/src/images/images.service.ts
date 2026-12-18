import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

function looksLikeImage(buf: Buffer): boolean {
  if (!buf || buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const webp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return jpeg || png || webp;
}

@Injectable()
export class ImagesService {
  constructor(private prisma: PrismaService) {}

  async create(file: any) {
    if (!file) throw new BadRequestException('Aucune image reçue');
    if (!ALLOWED.includes(file.mimetype) || !looksLikeImage(file.buffer)) {
      throw new BadRequestException('Format non autorisé (JPG, PNG ou WebP)');
    }
    return this.prisma.imageAsset.create({
      data: { mimeType: file.mimetype, size: file.size, data: new Uint8Array(file.buffer) },
      select: { id: true },
    });
  }

  async get(id: string) {
    const image = await this.prisma.imageAsset.findUnique({ where: { id } });
    if (!image) throw new NotFoundException('Image introuvable');
    return image;
  }
}