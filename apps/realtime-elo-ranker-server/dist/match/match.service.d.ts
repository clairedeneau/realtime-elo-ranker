import { MatchResultDto } from './dto/match-result.dto';
import { PlayerService } from '../player/player.service';
import { RankingService } from '../ranking/ranking.service';
export declare class MatchService {
    private readonly playerService;
    private readonly rankingService;
    constructor(playerService: PlayerService, rankingService: RankingService);
    processMatch(matchResult: MatchResultDto): Promise<{
        winner: {
            id: string;
            rank: number;
        };
        loser: {
            id: string;
            rank: number;
        };
    }>;
    private calculateElo;
}
