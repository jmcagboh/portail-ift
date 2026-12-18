import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CommunitiesModule } from './communities/communities.module';
import { EventsModule } from './events/events.module';
import { ParticipantsModule } from './participants/participants.module';
import { ReportsModule } from './reports/reports.module';
import { ConventionsModule } from './conventions/conventions.module';
import { StatsModule } from './stats/stats.module';
import { AssistantModule } from './assistant/assistant.module';
import { DocumentsModule } from './documents/documents.module';
import { ImagesModule } from './images/images.module';
import { FeedbackModule } from './feedback/feedback.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    CommunitiesModule,
    EventsModule,
    ParticipantsModule,
    ReportsModule,
    ConventionsModule,
    StatsModule,
    AssistantModule,
    DocumentsModule,
    ImagesModule,
    FeedbackModule,
  ],
})
export class AppModule {}