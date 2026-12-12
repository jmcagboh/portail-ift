import { Module } from '@nestjs/common';
import { ConventionsService } from './conventions.service';
import { ConventionsController } from './conventions.controller';

@Module({
  providers: [ConventionsService],
  controllers: [ConventionsController],
})
export class ConventionsModule {}