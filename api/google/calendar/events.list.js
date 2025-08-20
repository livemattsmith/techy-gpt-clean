import { google } from 'googleapis';
const auth = new google.auth.GoogleAuth({ credentials: JSON.parse(process.env.GOOGLE_SA_JSON), scopes: ['https://www.googleapis.com/auth/calendar'] });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-assistant-key'] !== process.env.ASSISTANT_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
}
  const calendar = google.calendar({ version: 'v3', auth });
  try {
    const resp = await calendar.events.list({
      calendarId: req.body.calendarId || 'primary',
      timeMin: req.body.timeMin,
      timeMax: req.body.timeMax,
      maxResults: req.body.maxResults || 100
    });
    res.status(200).json(resp.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}