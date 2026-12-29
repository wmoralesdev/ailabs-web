import { AwsClient } from "aws4fetch"

/**
 * The photos people add to their testimonial, in a private bucket of Cloudflare
 * R2. Nothing in it has a public address: the owner opens them with the links
 * that `pnpm testimonials` prints.
 */

/** Milliseconds the bucket has to answer. */
const TIMEOUT_MS = 10_000

/** Seconds that a link to a photo works. */
const LINK_SECONDS = 3600

/** An error whose `code` can be logged: it names nobody. */
const failure = (code: string) =>
  Object.assign(new Error("The photos are out of reach"), { code })

function bucket() {
  const {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET_NAME,
  } = process.env
  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET_NAME
  ) {
    throw failure("R2_UNSET")
  }
  return {
    client: new AwsClient({
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
      service: "s3",
      region: "auto",
      retries: 1,
    }),
    urlOf: (key: string) =>
      `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET_NAME}/${key}`,
  }
}

async function request(key: string, init: RequestInit) {
  const { client, urlOf } = bucket()
  const { ok, status } = await client.fetch(urlOf(key), {
    ...init,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!ok) throw failure(`R2_${status}`)
}

export function putPhoto(key: string, jpeg: Uint8Array<ArrayBuffer>) {
  return request(key, {
    method: "PUT",
    headers: { "content-type": "image/jpeg" },
    body: jpeg,
  })
}

/** Deleting one that is not there is not an error. */
export function deletePhoto(key: string) {
  return request(key, { method: "DELETE" })
}

/** An address that opens the photo for an hour, for whoever has it. */
export async function photoLink(key: string): Promise<string> {
  const { client, urlOf } = bucket()
  const signed = await client.sign(
    `${urlOf(key)}?X-Amz-Expires=${LINK_SECONDS}`,
    { aws: { signQuery: true } }
  )
  return signed.url
}
