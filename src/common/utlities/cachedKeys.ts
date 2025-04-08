export class CachedKeys {
   
  static getLiveMatchEventHashField( provider,eventId) {
    return `live_match_${provider}_${eventId}`;
  }

}
