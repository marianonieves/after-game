(() => {
  'use strict';

  const stepEvents = {
    minigame_started: 'step_started',
    minigame_completed: 'step_completed',
  };

  window.getAfterGameAnalyticsReference = () => {
    try {
      const analytics = window.gameanalytics;
      // GAState is exposed by the browser SDK pinned in the Pages workflow.
      const state = analytics?.state?.GAState;
      if (!state?.sessionIsStarted?.()) return null;
      return window.resultService?.createAnalyticsReference?.(
        analytics.GameAnalytics?.getUserId?.(), state.getSessionId?.()
      ) ?? null;
    } catch {
      // Receipt issuance must continue when analytics is unavailable.
      return null;
    }
  };

  // Supply the SDK object after configuring and initializing it.
  window.createAfterGameGameAnalyticsTransport = sdk => event => {
    const segments = ['after_game', event.name];
    if (event.game_id) segments.push(event.game_id);
    if (event.name === 'redemption_completed' && event.properties.redemption_code) {
      segments.push(event.properties.redemption_code);
    }
    if (event.name === 'coin_earned' && Number.isInteger(event.properties.balance) &&
        event.properties.balance > 0) {
      segments.push(String(event.properties.balance));
    }
    const eventId = segments.join(':');
    const value = event.duration_ms ?? event.properties.completed ??
      event.properties.amount ?? event.properties.balance;
    if (value === undefined) sdk.addDesignEvent(eventId);
    else sdk.addDesignEvent(eventId, value);

    const stepEvent = stepEvents[event.name];
    if (stepEvent && Number.isInteger(event.position) && event.position > 0) {
      const step = String(event.position).padStart(2, '0');
      sdk.addDesignEvent('after_game:' + stepEvent + ':' + step);
    }
  };
})();
