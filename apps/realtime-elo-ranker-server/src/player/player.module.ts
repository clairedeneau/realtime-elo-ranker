import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Player } from './player.entity';
import { PlayerService } from './player.service';
import { PlayerController } from './player.controller';
import { RankingModule } from '../ranking/ranking.module';

const entityFeatures = [Player];
const moduleImports = [
  TypeOrmModule.forFeature(entityFeatures),
  forwardRef(() => RankingModule),
];
const moduleControllers = [PlayerController];
const moduleProviders = [PlayerService];
const moduleExports = [PlayerService, TypeOrmModule];

@Module({
  imports: moduleImports,
  controllers: moduleControllers,
  providers: moduleProviders,
  exports: moduleExports,
})
export class PlayerModule {}
