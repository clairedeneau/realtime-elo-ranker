import { OnModuleInit } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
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
export declare class RankingService implements OnModuleInit {
    private readonly eventEmitter;
    private readonly playerRepository;
    private ranking;
    constructor(eventEmitter: EventEmitter2, playerRepository: Repository<Player>);
    onModuleInit(): Promise<void>;
    getRanking(): PlayerRank[];
    addPlayer(player: PlayerRank): void;
    updatePlayerRank(playerId: string, newRank: number): void;
    private emitRankingUpdate;
    getEventEmitter(): EventEmitter2;
}
