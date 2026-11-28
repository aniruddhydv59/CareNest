import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  const mockConnection = {
    readyState: 1, // Connected
    host: '127.0.0.1:27017',
    name: 'carenest-test',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: getConnectionToken(),
          useValue: mockConnection,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should report status ok when database is connected', () => {
    const result = controller.check();
    expect(result.status).toBe('ok');
    expect(result.service).toBe('carenest-backend');
    expect(result.database.status).toBe('connected');
    expect(result.database.name).toBe('carenest-test');
    expect(result.uptimeSeconds).toBeGreaterThanOrEqual(0);
    expect(result.memoryUsageMb).toBeGreaterThan(0);
  });

  it('should report status degraded when database is disconnected', () => {
    mockConnection.readyState = 0; // Disconnected
    const result = controller.check();
    expect(result.status).toBe('degraded');
    expect(result.database.status).toBe('disconnected');
    mockConnection.readyState = 1; // Restore
  });
});
