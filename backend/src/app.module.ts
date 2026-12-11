import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CommunitiesModule } from './communities/communities.module';

@Module({
  imports: [PrismaModule, AuthModule, CommunitiesModule],
})
export class AppModule {}