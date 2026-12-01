(() => {
  'use strict';

  // Supply the SDK object after configuring and initializing it.
  window.createAfterGameGameAnalyticsTransport = sdk => event => {
    const segments = ['after_game', event.name];
    if (event.game_id) segments.push(event.game_id);
    const eventId = segments.join(':');
    const value = event.duration_ms ?? event.properties.completed ?? event.properties.amount;
    if (value === undefined) sdk.addDesignEvent(eventId);
    else sdk.addDesignEvent(eventId, value);
  };
})();
