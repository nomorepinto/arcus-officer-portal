import {
  getAuthorizeUrl,
  getCognitoConfig,
  getLogoutUrl,
  getRevokeUrl,
  getTokenUrl,
  type CognitoConfig,
} from "@/lib/auth/config"

export type CognitoTokenSet = {
  accessToken: string
  idToken: string
  refreshToken: string
  expiresIn: number
}

type TokenEndpointResponse = {
  access_token?: string
  id_token?: string
  refresh_token?: string
  expires_in?: number
  error?: string
  error_description?: string
}

function basicAuthHeader(config: CognitoConfig) {
  const credentials = Buffer.from(
    `${config.clientId}:${config.clientSecret}`,
    "utf8",
  ).toString("base64")

  return `Basic ${credentials}`
}

async function postToken(
  config: CognitoConfig,
  body: URLSearchParams,
): Promise<TokenEndpointResponse> {
  const response = await fetch(getTokenUrl(config), {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(config),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  })

  const payload = (await response.json()) as TokenEndpointResponse
  if (!response.ok) {
    throw new Error(
      payload.error_description ?? payload.error ?? "Token request failed",
    )
  }

  return payload
}

function toTokenSet(
  payload: TokenEndpointResponse,
  previousRefreshToken?: string,
): CognitoTokenSet {
  if (
    !payload.access_token ||
    !payload.id_token ||
    typeof payload.expires_in !== "number"
  ) {
    throw new Error(
      payload.error_description ?? payload.error ?? "Token exchange failed",
    )
  }

  const refreshToken = payload.refresh_token ?? previousRefreshToken
  if (!refreshToken) {
    throw new Error("Token response did not include a refresh token")
  }

  return {
    accessToken: payload.access_token,
    idToken: payload.id_token,
    refreshToken,
    expiresIn: payload.expires_in,
  }
}

export async function exchangeAuthorizationCode(input: {
  code: string
  codeVerifier: string
}): Promise<CognitoTokenSet> {
  const config = getCognitoConfig()
  const payload = await postToken(
    config,
    new URLSearchParams({
      grant_type: "authorization_code",
      client_id: config.clientId,
      code: input.code,
      redirect_uri: config.redirectUri,
      code_verifier: input.codeVerifier,
    }),
  )

  return toTokenSet(payload)
}

export async function refreshTokens(refreshToken: string): Promise<CognitoTokenSet> {
  const config = getCognitoConfig()
  const payload = await postToken(
    config,
    new URLSearchParams({
      grant_type: "refresh_token",
      client_id: config.clientId,
      refresh_token: refreshToken,
    }),
  )

  return toTokenSet(payload, refreshToken)
}

export async function revokeRefreshToken(refreshToken: string) {
  const config = getCognitoConfig()

  await fetch(getRevokeUrl(config), {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(config),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: config.clientId,
      token: refreshToken,
    }),
  })
}

export function buildCognitoLogoutUrl() {
  return getLogoutUrl(getCognitoConfig())
}

export function buildAuthorizeUrl(input: {
  state: string
  nonce: string
  codeChallenge: string
}) {
  const config = getCognitoConfig()
  const authorizeUrl = new URL(getAuthorizeUrl(config))
  authorizeUrl.searchParams.set("response_type", "code")
  authorizeUrl.searchParams.set("client_id", config.clientId)
  authorizeUrl.searchParams.set("redirect_uri", config.redirectUri)
  authorizeUrl.searchParams.set("scope", "openid email")
  authorizeUrl.searchParams.set("state", input.state)
  authorizeUrl.searchParams.set("nonce", input.nonce)
  authorizeUrl.searchParams.set("code_challenge", input.codeChallenge)
  authorizeUrl.searchParams.set("code_challenge_method", "S256")
  return authorizeUrl.toString()
}
