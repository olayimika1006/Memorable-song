export async function onRequestPost({ request, env }) {
  try {
    const { recipient, relationship, occasion, genre, memories } = await request.json();

    if (!recipient || !memories) {
      return Response.json({ error: "Recipient and memories are required." }, { status: 400 });
    }

    const prompt = `Write a heartfelt, original song for ${recipient} (my ${relationship}) for their ${occasion}.
Genre/Vibe: ${genre}.
Memories & details to weave in: ${memories}.
Structure: [Verse 1], [Chorus], [Verse 2], [Chorus], [Outro].
Keep lines singable, specific, and emotional. No clichés or stage directions.`;

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
      }),
    });

    const aiData = await aiRes.json();
    const lyrics = aiData.choices?.[0]?.message?.content?.trim();

    if (!lyrics) {
      return Response.json({ error: "Lyrics generation failed." }, { status: 502 });
    }

    return Response.json({ lyrics });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
