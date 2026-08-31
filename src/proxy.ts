import { NextResponse, type NextRequest } from "next/server"

import { hasSessionCookie } from "@/lib/auth/cookies"

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/login") {
    return NextResponse.next()
  }

  if (hasSessionCookie((name) => Boolean(request.cookies.get(name)?.value))) {
    return NextResponse.next()
  }

  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = "/login"
  loginUrl.search = ""

  if (request.nextUrl.pathname !== "/") {
    loginUrl.searchParams.set(
      "from",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    )
  }

  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
