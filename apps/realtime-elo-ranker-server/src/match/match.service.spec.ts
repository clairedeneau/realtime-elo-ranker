import { Test, TestingModule } from '@nestjs/testing';
import { MatchService } from './match.service';
import { PlayerService } from '../player/player.service';
import { RankingService } from '../ranking/ranking.service';
import { UnprocessableEntityException } from '@nestjs/common';

describe('MatchService', () => {
  let service: MatchService;
  let mockPlayerService: any;
  let mockRankingService: any;

  beforeEach(async () => {
    mockPlayerService = {
      findOne: jest.fn(),
      updateRank: jest.fn(),
    };

    mockRankingService = {
      updatePlayerRank: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MatchService,
        {
          provide: PlayerService,
          useValue: mockPlayerService,
        },
        {
          provide: RankingService,
          useValue: mockRankingService,
        },
      ],
    }).compile();

    service = module.get<MatchService>(MatchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processMatch', () => {
    it('should process a match and update rankings', async () => {
      const matchResult = { winner: 'player1', loser: 'player2' };
      mockPlayerService.findOne
        .mockResolvedValueOnce({ id: 'player1', rank: 1000 })
        .mockResolvedValueOnce({ id: 'player2', rank: 1000 });
      mockPlayerService.updateRank.mockResolvedValue({});

      const result = await service.processMatch(matchResult);

      expect(result.winner.id).toBe('player1');
      expect(result.loser.id).toBe('player2');
      expect(result.winner.rank).toBeGreaterThan(1000);
      expect(result.loser.rank).toBeLessThan(1000);
      expect(mockPlayerService.updateRank).toHaveBeenCalledTimes(2);
      expect(mockRankingService.updatePlayerRank).toHaveBeenCalledTimes(2);
    });

    it('should process a draw match', async () => {
      const matchResult = { winner: 'player1', loser: 'player2', draw: true };
      mockPlayerService.findOne
        .mockResolvedValueOnce({ id: 'player1', rank: 1000 })
        .mockResolvedValueOnce({ id: 'player2', rank: 1000 });
      mockPlayerService.updateRank.mockResolvedValue({});

      const result = await service.processMatch(matchResult);

      expect(result.winner.id).toBe('player1');
      expect(result.loser.id).toBe('player2');
      // In a draw with equal ranks, both should stay at 1000
      expect(result.winner.rank).toBe(1000);
      expect(result.loser.rank).toBe(1000);
    });

    it('should calculate ELO correctly when winner has higher rank', async () => {
      const matchResult = { winner: 'player1', loser: 'player2' };
      mockPlayerService.findOne
        .mockResolvedValueOnce({ id: 'player1', rank: 1200 })
        .mockResolvedValueOnce({ id: 'player2', rank: 1000 });
      mockPlayerService.updateRank.mockResolvedValue({});

      const result = await service.processMatch(matchResult);

      // Winner has higher rank, so gains less points
      expect(result.winner.rank).toBeGreaterThan(1200);
      expect(result.winner.rank).toBeLessThan(1232); // Max gain would be 32
      expect(result.loser.rank).toBeLessThan(1000);
    });

    it('should calculate ELO correctly when loser has higher rank (upset)', async () => {
      const matchResult = { winner: 'player1', loser: 'player2' };
      mockPlayerService.findOne
        .mockResolvedValueOnce({ id: 'player1', rank: 1000 })
        .mockResolvedValueOnce({ id: 'player2', rank: 1200 });
      mockPlayerService.updateRank.mockResolvedValue({});

      const result = await service.processMatch(matchResult);

      // Upset: winner gains more points
      expect(result.winner.rank).toBeGreaterThan(1016);
      expect(result.loser.rank).toBeLessThan(1184);
    });

    it('should throw UnprocessableEntityException when winner does not exist', async () => {
      const matchResult = { winner: 'nonexistent', loser: 'player2' };
      mockPlayerService.findOne.mockResolvedValueOnce(null);

      await expect(service.processMatch(matchResult)).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('should throw UnprocessableEntityException when loser does not exist', async () => {
      const matchResult = { winner: 'player1', loser: 'nonexistent' };
      mockPlayerService.findOne
        .mockResolvedValueOnce({ id: 'player1', rank: 1000 })
        .mockResolvedValueOnce(null);

      await expect(service.processMatch(matchResult)).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('should handle draw with different ranks', async () => {
      const matchResult = { winner: 'player1', loser: 'player2', draw: true };
      mockPlayerService.findOne
        .mockResolvedValueOnce({ id: 'player1', rank: 1000 })
        .mockResolvedValueOnce({ id: 'player2', rank: 1200 });
      mockPlayerService.updateRank.mockResolvedValue({});

      const result = await service.processMatch(matchResult);

      // In a draw, lower-ranked player gains, higher-ranked player loses
      expect(result.winner.rank).toBeGreaterThan(1000);
      expect(result.loser.rank).toBeLessThan(1200);
    });
  });
});
