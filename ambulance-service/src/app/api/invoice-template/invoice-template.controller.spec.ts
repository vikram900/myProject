import { Test, TestingModule } from '@nestjs/testing';
import { InvoiceTemplateController } from './invoice-template.controller';

describe('InvoiceTemplateController', () => {
  let controller: InvoiceTemplateController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InvoiceTemplateController],
    }).compile();

    controller = module.get<InvoiceTemplateController>(InvoiceTemplateController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
