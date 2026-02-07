import {
  Injectable,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from './player.entity';
import { CreatePlayerDto } from './dto/create-player.dto';
import { RankingService } from '../ranking/ranking.service';

@Injectable()
export class PlayerService {
  constructor(
    @InjectRepository(Player)
    private readonly repo: Repository<Player>,
    private readonly rankings: RankingService,
  ) {}

  async create(createPlayerDto: CreatePlayerDto): Promise<Player> {
    const { id } = createPlayerDto;
    const normalizedId = id?.trim() ?? '';
    const baseRank = 1000;

    if (normalizedId === '') {
      throw new BadRequestException({
        code: 400,
        message: 'Player ID is required',
      });
    }

    const existingPlayer = await this.repo.findOne({
      where: { id: normalizedId },
    });
    if (existingPlayer) {
      throw new ConflictException({
        code: 409,
        message: 'Player already exists',
      });
    }

    const player = this.repo.create({ id: normalizedId, rank: baseRank });
    await this.repo.save(player);

    // Ajouter au classement en RAM
    this.rankings.addPlayer({ id: player.id, rank: player.rank });

    return player;
  }

  async findOne(id: string): Promise<Player | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAll(): Promise<Player[]> {
    return this.repo.find();
  }

  async updateRank(id: string, newRank: number): Promise<Player | null> {
    await this.repo.update(id, { rank: newRank });
    return this.repo.findOne({ where: { id } });
  }
}
