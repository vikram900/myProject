import { Test, TestingModule } from '@nestjs/testing';
import { ScratchCardController } from './scratch-card.controller';
import { ScratchCardService } from './scratch-card.service';

describe('ScratchCardController', () => {
  let controller: ScratchCardController;
  let service: ScratchCardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScratchCardController],
      providers: [
        {
          provide: ScratchCardService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            getActiveCards: jest.fn(),
            getCardsByRewardType: jest.fn(),
            getNetworkOffers: jest.fn(),
            getPartnerOffers: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ScratchCardController>(ScratchCardController);
    service = module.get<ScratchCardService>(ScratchCardService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // Add more test cases as needed
});
