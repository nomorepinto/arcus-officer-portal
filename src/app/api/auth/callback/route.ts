import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import {
  OAUTH_NONCE_COOKIE,
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  clearCookieOptions,
} from "@/lib/auth/cookies"
import { safeReturnPath } from "@/lib/auth/http"
import { exchangeAuthorizationCode } from "@/lib/auth/oauth"
import { applyTokenCookies } from "@/lib/auth/session"

function clearOauthCookies(response: NextResponse) {
  const options = clearCookieOptions()
  response.cookies.set(OAUTH_STATE_COOKIE, "", options)
  response.cookies.set(OAUTH_NONCE_COOKIE, "", options)
  response.cookies.set(OAUTH_VERIFIER_COOKIE, "", options)
  response.cookies.set(OAUTH_RETURN_COOKIE, "", options)
  return response
}

function loginErrorRedirect(message: string) {
  const url = new URL("/login", process.env.PRIVATE_COGNITO_LOGOUT_URI ?? "http://localhost:3000")
  url.searchParams.set("error", message)
  return clearOauthCookies(NextResponse.redirect(url))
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

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const state = requestUrl.searchParams.get("state")
  const oauthError = requestUrl.searchParams.get("error")

  if (oauthError) {
    return loginErrorRedirect(oauthError)
  }

  if (!code || !state) {
    return loginErrorRedirect("missing_code")
  }

  const jar = await cookies()
  const expectedState = jar.get(OAUTH_STATE_COOKIE)?.value
  const nonce = jar.get(OAUTH_NONCE_COOKIE)?.value
  const verifier = jar.get(OAUTH_VERIFIER_COOKIE)?.value
  const returnPath = safeReturnPath(jar.get(OAUTH_RETURN_COOKIE)?.value)

  if (!expectedState || !nonce || !verifier || expectedState !== state) {
    return loginErrorRedirect("invalid_state")
  }

  try {
    const tokens = await exchangeAuthorizationCode({
      code,
      codeVerifier: verifier,
    })
    const payload = decodeJwtPayload(tokens.idToken)

    if (payload?.nonce !== nonce) {
      return loginErrorRedirect("invalid_nonce")
    }

    const origin = new URL(process.env.PRIVATE_COGNITO_REDIRECT_URI ?? request.url)
    const response = applyTokenCookies(
      NextResponse.redirect(new URL(returnPath, origin.origin)),
      tokens,
    )

    return clearOauthCookies(response)
  } catch (error) {
    console.error("Cognito callback failed", error)
    return loginErrorRedirect("token_exchange_failed")
  }
}
