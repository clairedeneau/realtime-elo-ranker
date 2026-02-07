import { Repository } from 'typeorm';
import { Player } from './player.entity';
import { CreatePlayerDto } from './dto/create-player.dto';
import { RankingService } from '../ranking/ranking.service';
export declare class PlayerService {
    private readonly playerRepository;
    private readonly rankingService;
    constructor(playerRepository: Repository<Player>, rankingService: RankingService);
    create(createPlayerDto: CreatePlayerDto): Promise<Player>;
    findOne(id: string): Promise<Player | null>;
    findAll(): Promise<Player[]>;
    updateRank(id: string, newRank: number): Promise<Player | null>;
}
