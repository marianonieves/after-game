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

  const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
  const referencePattern = /^(?:(?:IOS|AND|MOB)-[A-F0-9]{8}\s*·\s*)?GA1-([A-Za-z0-9_-]{43})$/;

  function createAnalyticsReference(userId, sessionId) {
    if (!uuidPattern.test(userId) || !uuidPattern.test(sessionId)) return null;
    const hex = (userId + sessionId).replace(/-/g, '');
    const bytes = hex.match(/../g).map(pair => parseInt(pair, 16));
    return 'GA1-' + btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function readAnalyticsReference(value) {
    const token = referencePattern.exec(String(value ?? '').trim())?.[1];
    if (!token) return null;
    const bytes = atob(token.replace(/-/g, '+').replace(/_/g, '/') + '=');
    const hex = Array.from(bytes, byte => byte.charCodeAt(0).toString(16).padStart(2, '0')).join('');
    const formatUuid = value => value.replace(
      /^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'
    );
    const ids = {userId:formatUuid(hex.slice(0, 32)), sessionId:formatUuid(hex.slice(32))};
    return createAnalyticsReference(ids.userId, ids.sessionId) === 'GA1-' + token ? ids : null;
  }

  return {issue, localTime, validate, createAnalyticsReference, readAnalyticsReference};
})();