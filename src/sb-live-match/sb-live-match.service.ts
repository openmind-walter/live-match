import { Injectable, OnModuleInit } from '@nestjs/common';
import { CacheService } from 'src/cache/cache.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { SBLiveMatch, SBLiveMatchResponse } from './model/sbliveMatch';
import { LoggerService } from 'src/common/services/logger.service';
import { CachedKeys } from 'src/common/utlities/cachedKeys';
import { Cron } from '@nestjs/schedule';

const PROVIDER = 'SB';
@Injectable()
export class SbLiveMatchService implements OnModuleInit {
    constructor(
        private configService: ConfigService,
        private cacheService: CacheService,
        private loggerService: LoggerService,
    ) { }
    onModuleInit() {
    setInterval(() => {
        this.updateSbLiveMatchCache();
    }, 30000);
    }


    async updateSbLiveMatchCache() {
        try {
            const sbLiveMatches = await this.getSBLiveMatch();
            if (sbLiveMatches.length > 0) {
                const liveMatchKey = this.configService.get<string>('liveMatchKey');
                const dragonflyClient = this.configService.get<string>('dragonflyClient');
                if (!liveMatchKey || !dragonflyClient) {
                    this.loggerService.error(
                        'Configuration keys liveMatchKey or dragonflyClient are missing',
                        SbLiveMatchService.name,
                    );
                    return;
                }
                const pipeline = this.cacheService.pipeline(dragonflyClient);
                const updateAt = new Date().toISOString();
                sbLiveMatches.forEach((match) => {
                    const field = CachedKeys.getLiveMatchEventHashField(PROVIDER, match.MatchID);
                    pipeline.hset(
                        liveMatchKey,
                        field,
                        JSON.stringify({ ...match, updateAt }),
                    );
                });

                await this.cacheService.executePipeline(pipeline);
            }
        } catch (error) {
            this.loggerService.error(
                `Failed to update SB Live Match cache: ${error.message}`,
                SbLiveMatchService.name,
            );
        }
    }



    async getSBLiveMatch(): Promise<SBLiveMatch[]> {
        try {
            const url = this.configService.get<string>('SB_LIVE_MATCH_URL');
            console.log(url)
            if (!url) {
                this.loggerService.error(
                    'SB_LIVE_MATCH_URL is not defined in the configuration',
                    SbLiveMatchService.name,
                );
                return [];
            }
            const response = await axios.get(url);
            const sBLiveMatchResponse = response.data as SBLiveMatchResponse;
            if (!sBLiveMatchResponse?.data?.getMatches) {
                this.loggerService.error(
                    'No matches found in the SB Live Match response',
                    SbLiveMatchService.name,
                );
                return [];
            }

            return sBLiveMatchResponse.data.getMatches;
        } catch (error) {
            this.loggerService.error(
                `Failed to get SB Live Match: ${error.message}`,
                SbLiveMatchService.name,
            );
            return [];
        }
    }


    @Cron('0 0 * * *')
    async deleteOldLiveMatchCache() {
        try {
            const liveMatchKey = this.configService.get<string>('liveMatchKey');
            const dragonflyClient = this.configService.get<string>('dragonflyClient');
            if (!liveMatchKey || !dragonflyClient) {
                this.loggerService.error(
                    'Configuration keys liveMatchKey or dragonflyClient are missing',
                    SbLiveMatchService.name,
                );
                return;
            }

            const fields = await this.cacheService.hkeys(dragonflyClient, liveMatchKey);
            const now = new Date();
            const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

            const pipeline = this.cacheService.pipeline(dragonflyClient);
            for (const field of fields) {
                const value = await this.cacheService.hGet(dragonflyClient, liveMatchKey, field);
                if (value) {
                    const parsedValue = JSON.parse(value);
                    const updateAt = new Date(parsedValue.updateAt);
                    if (updateAt < twoDaysAgo) {
                        pipeline.hdel(liveMatchKey, field);
                    }
                }
            }

            await this.cacheService.executePipeline(pipeline);
            this.loggerService.info(
                'Successfully deleted old SB Live Match cache entries',
                SbLiveMatchService.name,
            );
        } catch (error) {
            this.loggerService.error(
                `Failed to delete old SB Live Match cache: ${error.message}`,
                SbLiveMatchService.name,
            );
        }
    }

}