export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const { email, recipient, occasion, genre, lyrics } = body;

    if (!email || !lyrics) {
      return Response.json({ error: "Email and lyrics are required." }, { status: 400 });
    }

    const reference = `MS-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: 15000 * 100, // ₦15,000 in kobo
        reference,
        callback_url: `https://memorablesong.com/?status=paid&ref=${reference}`,
        metadata: {
          recipient,
          occasion,
          genre,
          lyrics_preview: lyrics.slice(0, 400),
        },
      }),
    });

    const psData = await psRes.json();
    if (!psData.status) {
      return Response.json({ error: psData.message || "Paystack init failed." }, { status: 502 });
    }

    return Response.json({
      reference,
      authorization_url: psData.data.authorization_url,
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
