import { Test, TestingModule } from '@nestjs/testing';
import { TestSuggestionService } from './test-suggestion.service';

describe('TestSuggestionService', () => {
  let service: TestSuggestionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TestSuggestionService],
    }).compile();

    service = module.get<TestSuggestionService>(TestSuggestionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
