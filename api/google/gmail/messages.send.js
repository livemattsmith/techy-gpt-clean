import { google } from 'googleapis';
const auth = new google.auth.GoogleAuth({ credentials: JSON.parse(process.env.GOOGLE_SA_JSON), scopes: ['https://www.googleapis.com/auth/gmail.send','https://www.googleapis.com/auth/gmail.readonly'] });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-assistant-key'] !== process.env.ASSISTANT_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
}
  const gmail = google.gmail({ version: 'v1', auth });
  try {
    const resp = await gmail.users.messages.send({
      userId: 'me',
      requestBody: req.body
    });
    res.status(200).json(resp.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}