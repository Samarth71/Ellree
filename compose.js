export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { mood } = req.body;
  if (!mood) return res.status(400).json({ error: 'mood is required' });

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1000,
      system: `You are Ellerre, an AI music composer. Respond ONLY with a valid JSON object, no markdown, no preamble:
{
  "trackName": "poetic 4-7 word title",
  "genre": "one of: Ambient, Lo-fi, Cinematic, Orchestral, Electronic, Jazz nocturne, Neo-classical, Post-rock",
  "tempo": "72 bpm",
  "key": "D minor",
  "duration": "3:47",
  "description": "2-3 sentences using sensory language about how it sounds and what it evokes",
  "instruments": ["instrument1", "instrument2", "instrument3"]
}`,
      messages: [{ role: 'user', content: `Compose a track for this mood: ${mood}` }]
    })
  });

  if (!response.ok) {
    const err = await response.json();
    return res.status(500).json({ error: err.error?.message || 'API error' });
  }

  const data = await response.json();
  const text = data.content[0].text.trim().replace(/```json|```/g, '').trim();
  const track = JSON.parse(text);

  return res.status(200).json(track);
}
