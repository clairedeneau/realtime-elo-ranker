import { Test, TestingModule } from '@nestjs/testing';
import { PlayerService } from './player.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Player } from './player.entity';
import { RankingService } from '../ranking/ranking.service';
import { ConflictException, BadRequestException } from '@nestjs/common';

describe('PlayerService', () => {
  let service: PlayerService;
  let mockPlayerRepository: any;
  let mockRankingService: any;

  beforeEach(async () => {
    mockPlayerRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
    };

    mockRankingService = {
      addPlayer: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlayerService,
        {
          provide: getRepositoryToken(Player),
          useValue: mockPlayerRepository,
        },
        {
          provide: RankingService,
          useValue: mockRankingService,
        },
      ],
    }).compile();

    service = module.get<PlayerService>(PlayerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new player successfully', async () => {
      const createPlayerDto = { id: 'player1' };
      const expectedPlayer = { id: 'player1', rank: 1000 };

      mockPlayerRepository.findOne.mockResolvedValue(null);
      mockPlayerRepository.create.mockReturnValue(expectedPlayer);
      mockPlayerRepository.save.mockResolvedValue(expectedPlayer);

      const result = await service.create(createPlayerDto);

      expect(result).toEqual(expectedPlayer);
      expect(mockPlayerRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'player1' },
      });
      expect(mockPlayerRepository.create).toHaveBeenCalledWith({
        id: 'player1',
        rank: 1000,
      });
      expect(mockPlayerRepository.save).toHaveBeenCalledWith(expectedPlayer);
      expect(mockRankingService.addPlayer).toHaveBeenCalledWith({
        id: 'player1',
        rank: 1000,
      });
    });

    it('should throw BadRequestException when id is empty', async () => {
      const createPlayerDto = { id: '' };

      await expect(service.create(createPlayerDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when id is whitespace', async () => {
      const createPlayerDto = { id: '   ' };

      await expect(service.create(createPlayerDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw ConflictException when player already exists', async () => {
      const createPlayerDto = { id: 'existingPlayer' };
      mockPlayerRepository.findOne.mockResolvedValue({
        id: 'existingPlayer',
        rank: 1000,
      });

      await expect(service.create(createPlayerDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findOne', () => {
    it('should return a player when found', async () => {
      const expectedPlayer = { id: 'player1', rank: 1000 };
      mockPlayerRepository.findOne.mockResolvedValue(expectedPlayer);

      const result = await service.findOne('player1');

      expect(result).toEqual(expectedPlayer);
      expect(mockPlayerRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'player1' },
      });
    });

    it('should return null when player not found', async () => {
      mockPlayerRepository.findOne.mockResolvedValue(null);

      const result = await service.findOne('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all players', async () => {
      const expectedPlayers = [
        { id: 'player1', rank: 1000 },
        { id: 'player2', rank: 1100 },
      ];
      mockPlayerRepository.find.mockResolvedValue(expectedPlayers);

      const result = await service.findAll();

      expect(result).toEqual(expectedPlayers);
      expect(mockPlayerRepository.find).toHaveBeenCalled();
    });

    it('should return empty array when no players', async () => {
      mockPlayerRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('updateRank', () => {
    it('should update player rank and return updated player', async () => {
      const updatedPlayer = { id: 'player1', rank: 1100 };
      mockPlayerRepository.update.mockResolvedValue({ affected: 1 });
      mockPlayerRepository.findOne.mockResolvedValue(updatedPlayer);

      const result = await service.updateRank('player1', 1100);

      expect(result).toEqual(updatedPlayer);
      expect(mockPlayerRepository.update).toHaveBeenCalledWith('player1', {
        rank: 1100,
      });
    });

    it('should return null when player not found', async () => {
      mockPlayerRepository.update.mockResolvedValue({ affected: 0 });
      mockPlayerRepository.findOne.mockResolvedValue(null);

      const result = await service.updateRank('nonexistent', 1100);

      expect(result).toBeNull();
    });
  });
});
