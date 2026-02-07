import { Test, TestingModule } from '@nestjs/testing';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';
import { NotFoundException } from '@nestjs/common';

describe('MatchController', () => {
  let controller: MatchController;
  let mockMatchService: any;

  beforeEach(async () => {
    mockMatchService = {
      processMatch: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MatchController],
      providers: [
        {
          provide: MatchService,
          useValue: mockMatchService,
        },
      ],
    }).compile();

    controller = module.get<MatchController>(MatchController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('postMatchResult', () => {
    it('should process a match and return updated players', async () => {
      const matchResultDto = { winner: 'player1', loser: 'player2' };
      const expectedResult = {
        winner: { id: 'player1', rank: 1016 },
        loser: { id: 'player2', rank: 984 },
      };

      mockMatchService.processMatch.mockResolvedValue(expectedResult);

      const result = await controller.postMatchResult(matchResultDto);

      expect(result).toEqual(expectedResult);
      expect(mockMatchService.processMatch).toHaveBeenCalledWith(
        matchResultDto,
      );
    });

    it('should throw NotFoundException when player not found', async () => {
      const matchResultDto = { winner: 'unknown', loser: 'player2' };

      mockMatchService.processMatch.mockRejectedValue(
        new NotFoundException('Player unknown not found'),
      );

      await expect(controller.postMatchResult(matchResultDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should process a draw match', async () => {
      const matchResultDto = {
        winner: 'player1',
        loser: 'player2',
        draw: true,
      };
      const expectedResult = {
        winner: { id: 'player1', rank: 1000 },
        loser: { id: 'player2', rank: 1000 },
      };

      mockMatchService.processMatch.mockResolvedValue(expectedResult);

      const result = await controller.postMatchResult(matchResultDto);

      expect(result).toEqual(expectedResult);
      expect(mockMatchService.processMatch).toHaveBeenCalledWith(
        matchResultDto,
      );
    });
  });
});
