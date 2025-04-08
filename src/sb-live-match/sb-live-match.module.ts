import { Module } from '@nestjs/common';
import { SbLiveMatchService } from './sb-live-match.service';
import { CacheModule } from 'src/cache/cache.module';
import { CacheService } from 'src/cache/cache.service';
import { LoggerService } from 'src/common/services/logger.service';

@Module({
      providers: [
        SbLiveMatchService,
        CacheService,
        LoggerService,
      ],
      imports: [CacheModule],
})
export class SbLiveMatchModule { }
