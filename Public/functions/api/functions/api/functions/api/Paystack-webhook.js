async function verifySignature(secret, rawBody, signature) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
  const computed = [...new Uint8Array(sigBuf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return computed === signature;
}

export async function onRequestPost({ request, env }) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") || "";

  const isValid = await verifySignature(env.PAYSTACK_SECRET_KEY, rawBody, signature);
  if (!isValid) {
    return new Response("Invalid signature", { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "charge.success") {
    const order = event.data;
    // TODO: 1. Trigger your music generation API (e.g., Suno/Udio/ElevenLabs/etc.)
    // TODO: 2. Save final MP3 URL to Cloudflare R2 and email the /gift/<token> link
    console.log("Verified payment:", order.reference, order.customer.email);
  }

  return new Response("OK", { status: 200 });
}
