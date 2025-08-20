import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_SECRET });

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  const apiKey = req.headers["x-assistant-key"];
  if (!apiKey || apiKey !== process.env.ASSISTANT_KEY) {
    return res.status(403).json({ error: "Forbidden" });
  }
  const { database_alias, database_id, filter = {}, page_size = 100 } = req.body || {};
  const aliases = require("../../id_aliases.json"); // ensure this file is deployed

  const dbId = database_id || (aliases[database_alias] && aliases[database_alias].database_id);
  if (!dbId) return res.status(400).json({ error: "Unknown database" });

  try {
    const resp = await notion.databases.query({
      database_id: dbId,
      filter,
      page_size
    });
    return res.status(200).json(resp);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
