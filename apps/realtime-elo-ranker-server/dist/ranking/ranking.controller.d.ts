import { MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';
import { RankingService } from './ranking.service';
export declare class RankingController {
    private readonly rankingService;
    constructor(rankingService: RankingService);
    getRanking(): import("./ranking.service").PlayerRank[];
    subscribeToEvents(): Observable<MessageEvent>;
}
