import { Test, TestingModule } from '@nestjs/testing';
import { ConsultationLeadsController } from './consultation-leads.controller';

describe('ConsultationLeadsController', () => {
  let controller: ConsultationLeadsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConsultationLeadsController],
    }).compile();

    controller = module.get<ConsultationLeadsController>(ConsultationLeadsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
