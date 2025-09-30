import express from 'express';
import path from 'path';
import fs from 'fs';

const port = 3000;
const app = express();
const pathToLog = path.join(import.meta.dirname, 'log.txt');

fs.existsSync(pathToLog) || fs.writeFileSync(pathToLog, '', 'utf-8');

app.use(express.json({ limit: '10MB' }));

app.get('/api/log-to-file', (req, res) => {
  res.json({ error: 'Please call me with request method POST' });
});

app.post('/api/log-to-file', (req, res) => {
  const { body } = req;
  res.json({ extra: 'Oh yeah', ...body });
  fs.appendFileSync(pathToLog, JSON.stringify(body, null, '  ') + ',\n\n', 'utf-8');
});

app.get('/api/see-log', (req, res) => {
  let log = fs.readFileSync(pathToLog, 'utf-8');
  let lastCommaIndex = log.lastIndexOf(',');
  log = log.substring(0, lastCommaIndex) + log.substring(lastCommaIndex + 1);
  res.json(JSON.parse(`[${log}]`));
});

app.get('/{*splat}', async (req, res) => {
  res.send(`
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Verdana">
      <h1>Welcome to our REST-api</h1>
      <p>Current routes:</p>
      <ul>
        <li>POST /api/log-to-file (to be used from Shuffle)</li>
        <li>GET /api/see-log (shows the log in your browser)</li>
      </ul>
    </body>
    </html>
  `);
});

app.listen(port, () => console.log(`Listening on http://localhost:${port}`));