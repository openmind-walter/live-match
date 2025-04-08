import { Module } from '@nestjs/common';
import { LiveMatchService } from './live-match.service';
import { CacheModule } from 'src/cache/cache.module';
import { CacheService } from 'src/cache/cache.service';
import { LoggerService } from 'src/common/services/logger.service';

@Module({
  providers: [
    LiveMatchService,
    CacheService,
    LoggerService,
  ],
  imports: [CacheModule],
})
export class LiveMatchModule { }
