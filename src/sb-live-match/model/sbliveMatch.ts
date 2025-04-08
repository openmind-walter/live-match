export type MatchState = 'off' | 'resume';
export interface SBLiveMatch {
    MatchID: number;
    Channel: string;
    Name: string;
    Home: string;
    Away: string;
    Type: string;
    League: string;
    bid: string;
    TimeStart: string;
    NowPlaying: number;
    IsLive: number;
    State: MatchState;
    UTCTimeStart: number;
}


export interface SBLiveMatchResponse {
    data: { getMatches: SBLiveMatch[] };
}

