import { Test, TestingModule } from '@nestjs/testing';
import { PlayerController } from './player.controller';
import { PlayerService } from './player.service';

describe('PlayerController', () => {
  let controller: PlayerController;
  let mockPlayerService: any;

  beforeEach(async () => {
    mockPlayerService = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlayerController],
      providers: [
        {
          provide: PlayerService,
          useValue: mockPlayerService,
        },
      ],
    }).compile();

    controller = module.get<PlayerController>(PlayerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a player and return it', async () => {
      const createPlayerDto = { id: 'player1' };
      const expectedPlayer = { id: 'player1', rank: 1000 };
      mockPlayerService.create.mockResolvedValue(expectedPlayer);

      const result = await controller.create(createPlayerDto);

      expect(result).toEqual(expectedPlayer);
      expect(mockPlayerService.create).toHaveBeenCalledWith(createPlayerDto);
    });
  });
});
