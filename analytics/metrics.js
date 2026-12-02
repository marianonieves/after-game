(() => {
  'use strict';
  if (window.AfterGameMetrics) return;

  const sessionId = crypto.randomUUID();
  let transport;
  let round;
  let minigame;

  function emit(name, properties = {}, {duration_ms, position, game_id} = {}) {
    if (!transport) return;
    const event = Object.freeze({
      schema_version: 1,
      event_id: crypto.randomUUID(),
      session_id: sessionId,
      occurred_at: new Date().toISOString(),
      name,
      round_id: round?.id ?? null,
      game_id: game_id ?? null,
      position: position ?? null,
      duration_ms: duration_ms ?? null,
      properties: Object.freeze(properties),
    });
    try {
      Promise.resolve(transport(event)).catch(() => {});
    } catch {
      // Telemetry must not interrupt a round or the wallet.
    }
  }

  const duration = startedAt => Math.round(performance.now() - startedAt);

  function minigameEnded(outcome) {
    if (!minigame) return;
    const {id, position, startedAt} = minigame;
    minigame = undefined;
    emit('minigame_' + outcome, {}, {game_id: id, position, duration_ms: duration(startedAt)});
  }

  function roundEnded(outcome, completed) {
    if (!round) return;
    minigameEnded('abandoned');
    emit('round_' + outcome, {completed}, {duration_ms: duration(round.startedAt)});
    round = undefined;
  }

  window.AfterGameMetrics = Object.freeze({
    setTransport(send) {
      if (send != null && typeof send !== 'function') throw new TypeError('Expected an event transport');
      transport = send;
    },
    opened(playable) {
      emit('game_opened', {playable});
    },
    roundStarted(total, retry) {
      round = {id: crypto.randomUUID(), startedAt: performance.now()};
      emit('round_started', {total, retry});
    },
    roundEnded,
    minigameStarted(id, position, limitSeconds) {
      minigame = {id, position, startedAt: performance.now()};
      emit('minigame_started', {limit_seconds: limitSeconds}, {game_id: id, position});
    },
    minigameEnded,
    coinEarned(balance) {
      emit('coin_earned', {amount: 1, balance});
    },
    walletBalance(balance) {
      emit('wallet_balance', {balance});
    },
    redemptionStarted(cost) {
      emit('redemption_started', {cost});
    },
    redemptionEnded(outcome, code) {
      const properties = outcome === 'completed' && typeof code === 'string' && /^[A-Z0-9]{4}$/.test(code)
        ? {redemption_code: code}
        : {};
      emit('redemption_' + outcome, properties);
    },
    receiptShown() {
      emit('receipt_shown');
    },
  });
})();
