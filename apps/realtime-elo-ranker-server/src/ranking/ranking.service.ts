import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../player/player.entity';

export interface PlayerRank {
  id: string;
  rank: number;
}

export interface RankingUpdate {
  type: 'RankingUpdate';
  player: PlayerRank;
}

@Injectable()
export class RankingService implements OnModuleInit {
  private leaderboard: PlayerRank[] = [];

  constructor(
    private readonly eventEmitter: EventEmitter2,
    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
  ) {}

  async onModuleInit() {
    // Charger le classement depuis la base de données au démarrage
    const players = await this.playerRepository.find();
    const entries = players.map((p) => ({ id: p.id, rank: p.rank }));
    this.leaderboard = this.sortRanking(entries);
  }

  getRanking(): PlayerRank[] {
    return this.sortRanking([...this.leaderboard]);
  }

  addPlayer(player: PlayerRank): void {
    this.leaderboard.push(player);
    this.leaderboard = this.sortRanking(this.leaderboard);
    this.emitRankingUpdate(player);
  }

  updatePlayerRank(playerId: string, newRank: number): void {
    const playerIndex = this.leaderboard.findIndex((p) => p.id === playerId);
    if (playerIndex !== -1) {
      this.leaderboard[playerIndex].rank = newRank;
      this.leaderboard = this.sortRanking(this.leaderboard);
      this.emitRankingUpdate({ id: playerId, rank: newRank });
    }
  }

  private emitRankingUpdate(player: PlayerRank): void {
    const update: RankingUpdate = {
      type: 'RankingUpdate',
      player,
    };
    this.eventEmitter.emit('ranking.update', update);
  }

  getEventEmitter(): EventEmitter2 {
    return this.eventEmitter;
  }

  private sortRanking(entries: PlayerRank[]): PlayerRank[] {
    return entries.sort((a, b) => b.rank - a.rank);
  }
}
