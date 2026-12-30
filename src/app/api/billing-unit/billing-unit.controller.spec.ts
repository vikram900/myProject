import { Test, TestingModule } from '@nestjs/testing';
import { BillingUnitController } from './billing-unit.controller';

describe('BillingUnitController', () => {
  let controller: BillingUnitController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BillingUnitController],
    }).compile();

    controller = module.get<BillingUnitController>(BillingUnitController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
