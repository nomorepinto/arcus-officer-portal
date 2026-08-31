import { redirectToLoginIfUnauthorized } from "@/lib/auth/http"

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init)

  if (redirectToLoginIfUnauthorized(response)) {
    throw new Error("Unauthorized")
  }

  return response
}
