import { MatchService } from './match.service';
import { MatchResultDto } from './dto/match-result.dto';
export declare class MatchController {
    private readonly matchService;
    constructor(matchService: MatchService);
    postMatchResult(matchResult: MatchResultDto): Promise<{
        winner: {
            id: string;
            rank: number;
        };
        loser: {
            id: string;
            rank: number;
        };
    }>;
}
