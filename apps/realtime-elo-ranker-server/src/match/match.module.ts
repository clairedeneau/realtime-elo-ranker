import { Module } from '@nestjs/common';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';
import { PlayerModule } from '../player/player.module';
import { RankingModule } from '../ranking/ranking.module';

const moduleImports = [PlayerModule, RankingModule];
const moduleControllers = [MatchController];
const moduleProviders = [MatchService];

@Module({
  imports: moduleImports,
  controllers: moduleControllers,
  providers: moduleProviders,
})
export class MatchModule {}
