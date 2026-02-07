import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PlayerModule } from './player/player.module';
import { MatchModule } from './match/match.module';
import { RankingModule } from './ranking/ranking.module';

const entityGlob = __dirname + '/**/*.entity{.ts,.js}';
const ormConfig = {
  type: 'sqlite',
  database: 'db.sqlite',
  entities: [entityGlob],
  synchronize: true,
};

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRoot(ormConfig),
    PlayerModule,
    MatchModule,
    RankingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
