import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { MembershipSubscriptionsService } from './membership-subscriptions.service';
import { MembershipSubscriptions } from 'src/app/schema';

describe('MembershipSubscriptionsService', () => {
  let service: MembershipSubscriptionsService;
  let mockModel: any;

  beforeEach(async () => {
    const mockModelToken = getModelToken(MembershipSubscriptions.name);
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MembershipSubscriptionsService,
        {
          provide: mockModelToken,
          useValue: {
            new: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            findById: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            findByIdAndDelete: jest.fn(),
            countDocuments: jest.fn(),
            aggregate: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MembershipSubscriptionsService>(MembershipSubscriptionsService);
    mockModel = module.get(mockModelToken);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
