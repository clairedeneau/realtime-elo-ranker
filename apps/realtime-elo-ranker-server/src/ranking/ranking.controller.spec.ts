import { Test, TestingModule } from '@nestjs/testing';
import { RankingController } from './ranking.controller';
import { RankingService } from './ranking.service';
import { NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('RankingController', () => {
  let controller: RankingController;
  let mockRankingService: any;
  let mockEventEmitter: EventEmitter2;

  beforeEach(async () => {
    mockEventEmitter = new EventEmitter2();

    mockRankingService = {
      getRanking: jest.fn(),
      getEventEmitter: jest.fn().mockReturnValue(mockEventEmitter),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RankingController],
      providers: [
        {
          provide: RankingService,
          useValue: mockRankingService,
        },
      ],
    }).compile();

    controller = module.get<RankingController>(RankingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getRanking', () => {
    it('should return ranking when players exist', () => {
      const expectedRanking = [
        { id: 'player1', rank: 1100 },
        { id: 'player2', rank: 1000 },
      ];
      mockRankingService.getRanking.mockReturnValue(expectedRanking);

      const result = controller.getRanking();

      expect(result).toEqual(expectedRanking);
      expect(mockRankingService.getRanking).toHaveBeenCalled();
    });

    it('should throw NotFoundException when no players', () => {
      mockRankingService.getRanking.mockReturnValue([]);

      expect(() => controller.getRanking()).toThrow(NotFoundException);
    });
  });

  describe('subscribeToEvents', () => {
    it('should return an observable', () => {
      const observable = controller.subscribeToEvents();

      expect(observable).toBeDefined();
      expect(typeof observable.subscribe).toBe('function');
    });

    it('should emit events when ranking updates', (done) => {
      const observable = controller.subscribeToEvents();
      const update = {
        type: 'RankingUpdate',
        player: { id: 'player1', rank: 1100 },
      };

      const subscription = observable.subscribe({
        next: (event) => {
          expect(event.data).toEqual(update);
          subscription.unsubscribe();
          done();
        },
      });

      // Emit event after subscription
      setTimeout(() => {
        mockEventEmitter.emit('ranking.update', update);
      }, 10);
    });

    it('should clean up listener on unsubscribe', () => {
      const removeListenerSpy = jest.spyOn(mockEventEmitter, 'removeListener');
      const observable = controller.subscribeToEvents();

      const subscription = observable.subscribe();
      subscription.unsubscribe();

      expect(removeListenerSpy).toHaveBeenCalledWith(
        'ranking.update',
        expect.any(Function),
      );
    });
  });
});
