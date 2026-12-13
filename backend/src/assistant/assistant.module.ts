import { Module } from '@nestjs/common';
import { AssistantService } from './assistant.service';
import { AssistantController } from './assistant.controller';
import { StatsModule } from '../stats/stats.module';

@Module({
  imports: [StatsModule],
  providers: [AssistantService],
  controllers: [AssistantController],
})
export class AssistantModule {}