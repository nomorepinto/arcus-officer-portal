import { NextResponse } from "next/server"

import {
  OAUTH_NONCE_COOKIE,
  OAUTH_RETURN_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  oauthCookieOptions,
} from "@/lib/auth/cookies"
import { isCognitoConfigured } from "@/lib/auth/config"
import { safeReturnPath } from "@/lib/auth/http"
import { buildAuthorizeUrl } from "@/lib/auth/oauth"
import { createPkce, randomOAuthValue } from "@/lib/auth/pkce"

export async function GET(request: Request) {
  if (!isCognitoConfigured()) {
    return NextResponse.json(
      { error: "Cognito is not configured" },
      { status: 500 },
    )
  }

  const returnPath = safeReturnPath(
    new URL(request.url).searchParams.get("from"),
  )
  const state = randomOAuthValue()
  const nonce = randomOAuthValue()
  const { verifier, challenge } = createPkce()
  const cookieOptions = oauthCookieOptions()

  const response = NextResponse.redirect(buildAuthorizeUrl({
    state,
    nonce,
    codeChallenge: challenge,
  }))

  response.cookies.set(OAUTH_STATE_COOKIE, state, cookieOptions)
  response.cookies.set(OAUTH_NONCE_COOKIE, nonce, cookieOptions)
  response.cookies.set(OAUTH_VERIFIER_COOKIE, verifier, cookieOptions)
  response.cookies.set(OAUTH_RETURN_COOKIE, returnPath, cookieOptions)

  return response
}
