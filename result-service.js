// Demo adapter. Replace issue and validate with HTTP calls when the backend is ready.
window.resultService = (() => {
  const timestamp = date => date.toISOString().slice(0, 19) + 'Z';

  async function issue(date) {
    const issuedAt = timestamp(date);
    const input = new TextEncoder().encode('after-game-demo:v1:' + issuedAt);
    const digest = await crypto.subtle.digest('SHA-256', input);
    const code = (new DataView(digest).getUint32(0) % (36 ** 4))
      .toString(36).toUpperCase().padStart(4, '0');
    return {code, issuedAt};
  }

  function localTime(date) {
    // Buenos Aires event time, UTC−03:00.
    return timestamp(new Date(date.getTime() - 180 * 60_000)).slice(0, 19);
  }

  async function validate(code, localDateTime) {
    if (!/^[A-Z0-9]{4}$/.test(code) ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(localDateTime)) return false;
    const date = new Date(localDateTime + '-03:00');
    if (!Number.isFinite(date.getTime()) || localTime(date) !== localDateTime) return false;
    return (await issue(date)).code === code;
  }

  return {issue, localTime, validate};
})();