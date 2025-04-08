import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ConfigModule } from '@nestjs/config';
import configuration from './config';
import { CacheModule } from './cache/cache.module';
import { SbLiveMatchModule } from './sb-live-match/sb-live-match.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    CacheModule,
    SbLiveMatchModule,
    ScheduleModule.forRoot(),
  ],
  controllers: [AppController],
})
export class AppModule { }
