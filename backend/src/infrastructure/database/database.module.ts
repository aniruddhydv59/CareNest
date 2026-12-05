import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
        maxPoolSize: configService.get<number>('database.maxPoolSize', 50),
        minPoolSize: configService.get<number>('database.minPoolSize', 5),
        serverSelectionTimeoutMS: configService.get<number>(
          'database.serverSelectionTimeoutMS',
          5000,
        ),
        socketTimeoutMS: configService.get<number>('database.socketTimeoutMS', 20000),
        connectTimeoutMS: configService.get<number>('database.connectTimeoutMS', 5000),
        maxIdleTimeMS: configService.get<number>('database.maxIdleTimeMS', 60000),
        retryWrites: true,
        autoIndex: configService.get<boolean>('database.autoIndex', false),
      }),
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
