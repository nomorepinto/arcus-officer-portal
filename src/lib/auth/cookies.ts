type CookieOptions = {
  httpOnly: boolean
  secure: boolean
  sameSite: "lax"
  path: string
  maxAge?: number
}

export const ACCESS_TOKEN_COOKIE = "arcus_access"
export const ID_TOKEN_COOKIE = "arcus_id"
export const REFRESH_TOKEN_COOKIE = "arcus_refresh"
export const OAUTH_STATE_COOKIE = "arcus_oauth_state"
export const OAUTH_VERIFIER_COOKIE = "arcus_oauth_verifier"
export const OAUTH_NONCE_COOKIE = "arcus_oauth_nonce"
export const OAUTH_RETURN_COOKIE = "arcus_oauth_return"

const oauthCookieMaxAge = 10 * 60
const refreshCookieMaxAge = 60 * 60 * 24 * 30

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  }
}

export function sessionCookieOptions(maxAge: number): CookieOptions {
  return {
    ...baseCookieOptions(),
    maxAge,
  }
}

export function oauthCookieOptions(): CookieOptions {
  return sessionCookieOptions(oauthCookieMaxAge)
}

export function refreshTokenCookieOptions(): CookieOptions {
  return sessionCookieOptions(refreshCookieMaxAge)
}

export function clearCookieOptions(): CookieOptions {
  return {
    ...baseCookieOptions(),
    maxAge: 0,
  }
}

export const SESSION_COOKIE_NAMES = [
  ACCESS_TOKEN_COOKIE,
  ID_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
] as const

export function hasSessionCookie(hasCookie: (name: string) => boolean) {
  return SESSION_COOKIE_NAMES.some((name) => hasCookie(name))
}
