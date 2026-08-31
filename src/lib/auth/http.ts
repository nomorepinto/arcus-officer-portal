export function safeReturnPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/"
  }

  if (value.includes("://") || value.includes("\\")) {
    return "/"
  }

  return value
}

export function redirectToLoginIfUnauthorized(response: Response) {
  if (response.status !== 401 || typeof window === "undefined") {
    return false
  }

  window.location.assign("/api/auth/login")
  return true
}
