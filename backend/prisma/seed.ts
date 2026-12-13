import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function account(email: string, fullName: string, role: any, password: string) {
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, fullName, role, passwordHash: await bcrypt.hash(password, 10) },
  });
}

async function main() {
  await account('admin@ift.tg', 'Administrateur IFT', 'ADMIN', 'Admin1234!');
  await account('gestionnaire@ift.tg', 'Gestionnaire IFT', 'GESTIONNAIRE', 'Gestion1234!');
  await account('manager@ift.tg', 'Responsable communauté', 'COMMUNITY_MANAGER', 'Manager1234!');
}

main().finally(() => prisma.$disconnect());