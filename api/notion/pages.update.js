import { Client } from '@notionhq/client';
import aliases from '../../../id_aliases.json' assert { type: 'json' };
const notion = new Client({ auth: process.env.NOTION_SECRET });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-assistant-key'] !== process.env.ASSISTANT_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
}
  const { page_id, properties } = req.body || {};
  if (!page_id) return res.status(400).json({ error: 'page_id required' });
  try {
    const page = await notion.pages.update({ page_id, properties });
    res.status(200).json(page);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}