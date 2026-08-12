import { Test, TestingModule } from '@nestjs/testing';
import { ClientController } from './client.controller';
import { ClientService } from './client.service';
import { UnauthorizedException } from '@nestjs/common';

describe('ClientController', () => {
  let controller: ClientController;

  const mockClientService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClientController],
      providers: [
        {
          provide: ClientService,
          useValue: mockClientService,
        },
        {
          provide: require('../shared-kernel/prisma/prisma.service').PrismaService,
          useValue: {
            user: { findFirst: jest.fn() },
          },
        },
      ],
    }).compile();

    controller = module.get<ClientController>(ClientController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should throw UnauthorizedException if tenant header is missing', async () => {
      await expect(controller.findAll(undefined)).rejects.toThrow(UnauthorizedException);
    });

    it('should query all clients for the matching tenant header', async () => {
      mockClientService.findAll.mockResolvedValueOnce([{ id: 'c1', name: 'Tata Consultancy' }]);
      const result = await controller.findAll('tenant-123', 'Tata', undefined, 1, 10);
      expect(result).toEqual([{ id: 'c1', name: 'Tata Consultancy' }]);
      expect(mockClientService.findAll).toHaveBeenCalledWith('tenant-123', {
        search: 'Tata',
        businessType: undefined,
        page: 1,
        limit: 10,
      });
    });
  });
});
