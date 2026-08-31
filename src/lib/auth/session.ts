import { CognitoJwtVerifier } from "aws-jwt-verify"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import {
  ACCESS_TOKEN_COOKIE,
  ID_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  clearCookieOptions,
  refreshTokenCookieOptions,
  sessionCookieOptions,
} from "@/lib/auth/cookies"
import { getCognitoConfig, isCognitoConfigured } from "@/lib/auth/config"
import { refreshTokens, type CognitoTokenSet } from "@/lib/auth/oauth"

export type Session = {
  sub: string
  email: string | null
  username: string | null
}

type CookieReader = {
  get(name: string): { value: string } | undefined
}

type LoadSessionResult = {
  session: Session | null
  applyCookies: (response: NextResponse) => NextResponse
}

let accessVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null
let idVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null

function getVerifiers() {
  const config = getCognitoConfig()

  accessVerifier ??= CognitoJwtVerifier.create({
    userPoolId: config.userPoolId,
    tokenUse: "access",
    clientId: config.clientId,
  })

  idVerifier ??= CognitoJwtVerifier.create({
    userPoolId: config.userPoolId,
    tokenUse: "id",
    clientId: config.clientId,
  })

  return { accessVerifier, idVerifier }
}

function decodeJwtPayload(token: string) {
  const parts = token.split(".")
  if (parts.length < 2) return null

  try {
    const json = Buffer.from(
      parts[1].replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    ).toString("utf8")
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

async function verifyTokens(accessToken: string, idToken: string): Promise<Session> {
  const { accessVerifier: access, idVerifier: id } = getVerifiers()
  const [accessPayload, idPayload] = await Promise.all([
    access.verify(accessToken),
    id.verify(idToken),
  ])

  return {
    sub: String(accessPayload.sub ?? idPayload.sub ?? ""),
    email: typeof idPayload.email === "string" ? idPayload.email : null,
    username:
      typeof accessPayload.username === "string"
        ? accessPayload.username
        : null,
  }
}

function tokenCookieWriter(tokens: CognitoTokenSet) {
  return (response: NextResponse) => {
    response.cookies.set(
      ACCESS_TOKEN_COOKIE,
      tokens.accessToken,
      sessionCookieOptions(tokens.expiresIn),
    )
    response.cookies.set(
      ID_TOKEN_COOKIE,
      tokens.idToken,
      sessionCookieOptions(tokens.expiresIn),
    )
    response.cookies.set(
      REFRESH_TOKEN_COOKIE,
      tokens.refreshToken,
      refreshTokenCookieOptions(),
    )
    return response
  }
}

export function applyTokenCookies(
  response: NextResponse,
  tokens: CognitoTokenSet,
) {
  return tokenCookieWriter(tokens)(response)
}

export function clearSessionCookies(response: NextResponse) {
  const options = clearCookieOptions()
  response.cookies.set(ACCESS_TOKEN_COOKIE, "", options)
  response.cookies.set(ID_TOKEN_COOKIE, "", options)
  response.cookies.set(REFRESH_TOKEN_COOKIE, "", options)
  return response
}

export async function loadSession(
  cookieStore?: CookieReader,
): Promise<LoadSessionResult> {
  const noop = (response: NextResponse) => response

  if (!isCognitoConfigured()) {
    return { session: null, applyCookies: noop }
  }

  const jar = cookieStore ?? (await cookies())
  const accessToken = jar.get(ACCESS_TOKEN_COOKIE)?.value
  const idToken = jar.get(ID_TOKEN_COOKIE)?.value
  const refreshToken = jar.get(REFRESH_TOKEN_COOKIE)?.value

  if (accessToken && idToken) {
    try {
      const session = await verifyTokens(accessToken, idToken)
      return { session, applyCookies: noop }
    } catch {
      // Access/ID token is missing, expired, or forged — try refresh next.
    }
  }

  if (!refreshToken) {
    return { session: null, applyCookies: noop }
  }

  try {
    const tokens = await refreshTokens(refreshToken)
    const session = await verifyTokens(tokens.accessToken, tokens.idToken)
    return { session, applyCookies: tokenCookieWriter(tokens) }
  } catch {
    return { session: null, applyCookies: noop }
  }
}

export async function getSession(): Promise<Session | null> {
  const { session } = await loadSession()
  return session
}

export async function getDisplayUser(): Promise<{ email: string | null } | null> {
  const jar = await cookies()
  const accessToken = jar.get(ACCESS_TOKEN_COOKIE)?.value
  const idToken = jar.get(ID_TOKEN_COOKIE)?.value
  const refreshToken = jar.get(REFRESH_TOKEN_COOKIE)?.value

  if (!accessToken && !idToken && !refreshToken) {
    return null
  }

  const payload = idToken ? decodeJwtPayload(idToken) : null
  const email = typeof payload?.email === "string" ? payload.email : null

  return { email }
}

export async function requireApiSession() {
  const { session, applyCookies } = await loadSession()

  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  return { ok: true as const, session, applyCookies }
}
