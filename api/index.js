const { Client }   = require('@notionhq/client');
const { google }   = require('googleapis');
const fs           = require('fs');
const path         = require('path');

const aliases = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'notion', 'config', 'id_aliases.json'), 'utf8')
);

const notion = new Client({ auth: process.env.NOTION_TOKEN });

const auth   = new google.auth.GoogleAuth({
  credentials: JSON.parse(process.env.GOOGLE_SA_JSON),
  scopes: [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/calendar'
  ]
});
const gmail   = google.gmail({ version: 'v1', auth });
const drive   = google.drive({ version: 'v3', auth });
const calendar= google.calendar({ version: 'v3', auth });

module.exports = async (req, res) => {
  if (req.headers['x-assistant-key'] !== process.env.ASSISTANT_KEY)
    return res.status(401).end('Unauthorized');

  const [, , svc, action] = req.url.split('/');       // /api/<svc>/<action>
  try {
    /* ---------------------------  NOTION  --------------------------------- */
    if (svc === 'notion') {
      if (action === 'query')  return res.json(await notion.databases.query(req.body));
      if (action === 'create') return res.json(await notion.pages.create(req.body));
      if (action === 'update') return res.json(await notion.pages.update(req.body));
      if (action === 'read')   return res.json(await notion.pages.retrieve(req.body));
    }
    /* ---------------------------  GMAIL   --------------------------------- */
    if (svc === 'gmail') {
      if (action === 'send') return res.json((await gmail.users.messages.send({ userId:'me', ...req.body })).data);
      if (action === 'get')  return res.json((await gmail.users.messages.get ({ userId:'me', ...req.body })).data);
    }
    /* ---------------------------  DRIVE   --------------------------------- */
    if (svc === 'drive') {
      if (action === 'upload') return res.json((await drive.files.create(req.body)).data);
      if (action === 'get')    return res.json((await drive.files.get   (req.body)).data);
      if (action === 'list')   return res.json((await drive.files.list  (req.body)).data);
    }
    /* -------------------------  CALENDAR  --------------------------------- */
    if (svc === 'calendar') {
      if (action === 'create') return res.json((await calendar.events.insert(req.body)).data);
    }
    return res.status(404).json({ error: 'Unknown route' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
