export const SESSION_COOKIE = "bpadel_session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isSessionToken = (v: unknown): v is string =>
  typeof v === "string" && UUID.test(v);
