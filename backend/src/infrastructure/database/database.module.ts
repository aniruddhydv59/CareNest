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
        maxPoolSize: configService.get<number>('database.maxPoolSize', 10),
        serverSelectionTimeoutMS: configService.get<number>(
          'database.serverSelectionTimeoutMS',
          5000,
        ),
        autoIndex: configService.get<boolean>('database.autoIndex', false),
      }),
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
