import { Client } from '@notionhq/client';
import aliases from '../../../id_aliases.json' assert { type: 'json' };
const notion = new Client({ auth: process.env.NOTION_SECRET });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-assistant-key'] !== process.env.ASSISTANT_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
}
  const { database_alias, database_id, properties } = req.body || {};
  const dbId = database_id || aliases.mappings?.[database_alias]?.database_id;
  if (!dbId) return res.status(400).json({ error: 'Unknown database' });
  try {
    const page = await notion.pages.create({ parent: { database_id: dbId }, properties });
    res.status(200).json(page);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
