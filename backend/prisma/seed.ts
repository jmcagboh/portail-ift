import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@ift.tg' },
    update: {},
    create: {
      email: 'admin@ift.tg',
      fullName: 'Administrateur IFT',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash('Admin1234!', 10),
    },
  });

  await prisma.user.upsert({
    where: { email: 'manager@ift.tg' },
    update: {},
    create: {
      email: 'manager@ift.tg',
      fullName: 'Responsable communauté',
      role: 'COMMUNITY_MANAGER',
      passwordHash: await bcrypt.hash('Manager1234!', 10),
    },
  });
}

main().finally(() => prisma.$disconnect());