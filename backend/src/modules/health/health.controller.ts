import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@ApiTags('Health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get('live')
  @ApiOperation({
    summary: 'Lightweight process liveness probe',
    description: 'Confirms the Node.js process is alive without querying external dependencies.',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Process is live' })
  live() {
    return {
      status: 'ok',
      service: 'carenest-backend',
      uptimeSeconds: Number(process.uptime().toFixed(1)),
      timestamp: new Date().toISOString(),
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Check API and database health status',
    description: 'Returns server liveness, uptime, memory, environment, and MongoDB connection state.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service is operational',
    schema: {
      example: {
        status: 'ok',
        service: 'carenest-backend',
        version: '0.1.0',
        environment: 'development',
        timestamp: '2026-11-28T00:00:00.000Z',
        uptimeSeconds: 42.5,
        memoryUsageMb: 85.3,
        database: {
          status: 'connected',
          host: '127.0.0.1:27017',
          name: 'carenest',
        },
      },
    },
  })
  check() {
    const dbStateMap: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    const readyState = this.connection.readyState;
    const dbStatus = dbStateMap[readyState] || 'unknown';
    const isDbConnected = readyState === 1;

    const memory = process.memoryUsage();

    return {
      status: isDbConnected ? 'ok' : 'degraded',
      service: 'carenest-backend',
      version: '0.1.0',
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime() * 10) / 10,
      memoryUsageMb: Math.round((memory.heapUsed / 1024 / 1024) * 100) / 100,
      database: {
        status: dbStatus,
        host: this.connection.host || 'unknown',
        name: this.connection.name || 'carenest',
      },
    };
  }
}
