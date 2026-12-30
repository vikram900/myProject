import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ScratchCardService } from './scratch-card.service';
import { ScratchCard } from '../../schema/scratch-card.schema';

describe('ScratchCardService', () => {
  let service: ScratchCardService;
  let mockModel: any;

  beforeEach(async () => {
    mockModel = {
      new: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
      countDocuments: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScratchCardService,
        {
          provide: getModelToken(ScratchCard.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<ScratchCardService>(ScratchCardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Add more test cases as needed
});
