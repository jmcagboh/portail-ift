import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CommunitiesModule } from './communities/communities.module';
import { EventsModule } from './events/events.module';
import { ReportsModule } from './reports/reports.module';
import { ConventionsModule } from './conventions/conventions.module';

@Module({
  imports: [PrismaModule, AuthModule, CommunitiesModule, EventsModule, ReportsModule, ConventionsModule],
})
export class AppModule {}