import { Test, TestingModule } from '@nestjs/testing';
import { TestSuggestionController } from './test-suggestion.controller';

describe('TestSuggestionController', () => {
  let controller: TestSuggestionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TestSuggestionController],
    }).compile();

    controller = module.get<TestSuggestionController>(TestSuggestionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
