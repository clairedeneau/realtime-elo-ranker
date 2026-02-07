import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RankingService } from './ranking.service';
import { RankingController } from './ranking.controller';
import { Player } from '../player/player.entity';

const entityFeatures = [Player];
const moduleImports = [TypeOrmModule.forFeature(entityFeatures)];
const moduleControllers = [RankingController];
const moduleProviders = [RankingService];
const moduleExports = [RankingService];

@Module({
  imports: moduleImports,
  controllers: moduleControllers,
  providers: moduleProviders,
  exports: moduleExports,
})
export class RankingModule {}
