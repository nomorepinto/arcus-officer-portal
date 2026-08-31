export type CognitoConfig = {
  region: string
  userPoolId: string
  clientId: string
  clientSecret: string
  domain: string
  redirectUri: string
  logoutUri: string
}

function requiredEnv(name: string) {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`${name} is not set`)
  }
  return value
}

function normalizeDomain(domain: string) {
  return domain.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

export function isCognitoConfigured() {
  return Boolean(
    process.env.PRIVATE_COGNITO_USER_POOL_ID?.trim() &&
      process.env.PRIVATE_COGNITO_CLIENT_ID?.trim() &&
      process.env.PRIVATE_COGNITO_CLIENT_SECRET?.trim() &&
      process.env.PRIVATE_COGNITO_DOMAIN?.trim() &&
      process.env.PRIVATE_COGNITO_REDIRECT_URI?.trim() &&
      process.env.PRIVATE_COGNITO_LOGOUT_URI?.trim(),
  )
}

export function getCognitoConfig(): CognitoConfig {
  const region =
    process.env.PRIVATE_AWS_REGION?.trim() ||
    requiredEnv("PRIVATE_COGNITO_REGION")

  return {
    region,
    userPoolId: requiredEnv("PRIVATE_COGNITO_USER_POOL_ID"),
    clientId: requiredEnv("PRIVATE_COGNITO_CLIENT_ID"),
    clientSecret: requiredEnv("PRIVATE_COGNITO_CLIENT_SECRET"),
    domain: normalizeDomain(requiredEnv("PRIVATE_COGNITO_DOMAIN")),
    redirectUri: requiredEnv("PRIVATE_COGNITO_REDIRECT_URI"),
    logoutUri: requiredEnv("PRIVATE_COGNITO_LOGOUT_URI"),
  }
}

export function getCognitoIssuer(config: CognitoConfig) {
  return `https://cognito-idp.${config.region}.amazonaws.com/${config.userPoolId}`
}

export function getAuthorizeUrl(config: CognitoConfig) {
  return `https://${config.domain}/oauth2/authorize`
}

export function getTokenUrl(config: CognitoConfig) {
  return `https://${config.domain}/oauth2/token`
}

export function getRevokeUrl(config: CognitoConfig) {
  return `https://${config.domain}/oauth2/revoke`
}

export function getLogoutUrl(config: CognitoConfig) {
  const logoutUrl = new URL(`https://${config.domain}/logout`)
  logoutUrl.searchParams.set("client_id", config.clientId)
  logoutUrl.searchParams.set("logout_uri", config.logoutUri)
  return logoutUrl.toString()
}
