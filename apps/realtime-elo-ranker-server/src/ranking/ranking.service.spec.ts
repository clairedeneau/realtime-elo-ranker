import { Test, TestingModule } from '@nestjs/testing';
import { RankingService } from './ranking.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Player } from '../player/player.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('RankingService', () => {
  let service: RankingService;
  let mockPlayerRepository: any;
  let mockEventEmitter: EventEmitter2;

  beforeEach(async () => {
    mockPlayerRepository = {
      find: jest.fn(),
    };

    mockEventEmitter = new EventEmitter2();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RankingService,
        {
          provide: getRepositoryToken(Player),
          useValue: mockPlayerRepository,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<RankingService>(RankingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should load players from database and sort by rank', async () => {
      const players = [
        { id: 'player1', rank: 1000 },
        { id: 'player2', rank: 1200 },
        { id: 'player3', rank: 900 },
      ];
      mockPlayerRepository.find.mockResolvedValue(players);

      await service.onModuleInit();

      const ranking = service.getRanking();
      expect(ranking).toHaveLength(3);
      expect(ranking[0].id).toBe('player2'); // Highest rank first
      expect(ranking[1].id).toBe('player1');
      expect(ranking[2].id).toBe('player3');
    });

    it('should handle empty database', async () => {
      mockPlayerRepository.find.mockResolvedValue([]);

      await service.onModuleInit();

      const ranking = service.getRanking();
      expect(ranking).toHaveLength(0);
    });
  });

  describe('getRanking', () => {
    it('should return a sorted copy of ranking', async () => {
      mockPlayerRepository.find.mockResolvedValue([
        { id: 'player1', rank: 1000 },
        { id: 'player2', rank: 1100 },
      ]);
      await service.onModuleInit();

      const ranking = service.getRanking();

      expect(ranking[0].rank).toBeGreaterThan(ranking[1].rank);
    });

    it('should return empty array when no players', async () => {
      mockPlayerRepository.find.mockResolvedValue([]);
      await service.onModuleInit();

      const ranking = service.getRanking();

      expect(ranking).toEqual([]);
    });
  });

  describe('addPlayer', () => {
    beforeEach(async () => {
      mockPlayerRepository.find.mockResolvedValue([]);
      await service.onModuleInit();
    });

    it('should add a player and emit event', () => {
      const emitSpy = jest.spyOn(mockEventEmitter, 'emit');
      const player = { id: 'newPlayer', rank: 1000 };

      service.addPlayer(player);

      const ranking = service.getRanking();
      expect(ranking).toContainEqual(player);
      expect(emitSpy).toHaveBeenCalledWith('ranking.update', {
        type: 'RankingUpdate',
        player,
      });
    });

    it('should maintain sorted order after adding player', () => {
      service.addPlayer({ id: 'player1', rank: 1200 });
      service.addPlayer({ id: 'player2', rank: 1000 });
      service.addPlayer({ id: 'player3', rank: 1100 });

      const ranking = service.getRanking();
      expect(ranking[0].id).toBe('player1');
      expect(ranking[1].id).toBe('player3');
      expect(ranking[2].id).toBe('player2');
    });
  });

  describe('updatePlayerRank', () => {
    beforeEach(async () => {
      mockPlayerRepository.find.mockResolvedValue([
        { id: 'player1', rank: 1000 },
        { id: 'player2', rank: 1100 },
      ]);
      await service.onModuleInit();
    });

    it('should update player rank and emit event', () => {
      const emitSpy = jest.spyOn(mockEventEmitter, 'emit');

      service.updatePlayerRank('player1', 1200);

      const ranking = service.getRanking();
      const player = ranking.find((p) => p.id === 'player1');
      expect(player?.rank).toBe(1200);
      expect(emitSpy).toHaveBeenCalledWith('ranking.update', {
        type: 'RankingUpdate',
        player: { id: 'player1', rank: 1200 },
      });
    });

    it('should re-sort ranking after update', () => {
      service.updatePlayerRank('player1', 1500);

      const ranking = service.getRanking();
      expect(ranking[0].id).toBe('player1');
      expect(ranking[0].rank).toBe(1500);
    });

    it('should not emit event for non-existent player', () => {
      const emitSpy = jest.spyOn(mockEventEmitter, 'emit');
      emitSpy.mockClear();

      service.updatePlayerRank('nonexistent', 1200);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('getEventEmitter', () => {
    it('should return the event emitter', () => {
      const emitter = service.getEventEmitter();
      expect(emitter).toBe(mockEventEmitter);
    });
  });
});
