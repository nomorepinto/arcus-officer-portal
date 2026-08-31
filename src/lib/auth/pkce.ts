import { createHash, randomBytes } from "node:crypto"

function base64Url(buffer: Buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "")
}

export function randomOAuthValue() {
  return base64Url(randomBytes(32))
}

export function createPkce() {
  const verifier = randomOAuthValue()
  const challenge = base64Url(createHash("sha256").update(verifier).digest())

  return { verifier, challenge }
}
