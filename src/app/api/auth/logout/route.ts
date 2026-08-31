import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies"
import { isCognitoConfigured } from "@/lib/auth/config"
import { buildCognitoLogoutUrl, revokeRefreshToken } from "@/lib/auth/oauth"
import { clearSessionCookies } from "@/lib/auth/session"

async function handleLogout() {
  const jar = await cookies()
  const refreshToken = jar.get(REFRESH_TOKEN_COOKIE)?.value

  if (refreshToken && isCognitoConfigured()) {
    try {
      await revokeRefreshToken(refreshToken)
    } catch (error) {
      console.error("Failed to revoke Cognito refresh token", error)
    }
  }

  const logoutDestination = isCognitoConfigured()
    ? buildCognitoLogoutUrl()
    : "/login"

  return clearSessionCookies(
    NextResponse.redirect(logoutDestination, 303),
  )
}

export async function GET() {
  return handleLogout()
}

export async function POST() {
  return handleLogout()
}
