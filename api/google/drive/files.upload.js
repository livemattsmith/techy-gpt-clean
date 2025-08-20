import { google } from 'googleapis';
const auth = new google.auth.GoogleAuth({ credentials: JSON.parse(process.env.GOOGLE_SA_JSON), scopes: ['https://www.googleapis.com/auth/drive'] });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-assistant-key'] !== process.env.ASSISTANT_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
}
  const drive = google.drive({ version: 'v3', auth });
  try {
    const resp = await drive.files.create({
      requestBody: {
        name: req.body.name,
        mimeType: req.body.mimeType
      },
      media: {
        mimeType: req.body.mimeType,
        body: req.body.base64 ? Buffer.from(req.body.base64, 'base64') : ''
      }
    });
    res.status(200).json(resp.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}