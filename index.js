import express from 'express';
import path from 'path';
import fs from 'fs';
import settings from './settings.json' with { type: 'json' };

// Port to start the REST api on
const port = 3000;

// Create a web server
const app = express();

// Make the web server able to read request-bodies
app.use(express.json({ limit: '10MB' }));

// Create log files if they don't exist
settings.map(x => x.logfile).forEach(logfile => {
  let logpath = path.join(import.meta.dirname, logfile);
  fs.existsSync(logpath) || fs.writeFileSync(logpath, '', 'utf-8');
});

// Create rest routes
let help1 = '', help2 = '';
settings.forEach(({ route, logfile }) => {
  let logpath = path.join(import.meta.dirname, logfile);
  app.get(route, (_req, res) => {
    res.send('Visit this route using a POST-request (you are using a GET request right now)!');
  });
  app.get(route + '-see-log', (_req, res) => {
    let jsonStr = fs.readFileSync(logpath, 'utf-8');
    jsonStr = '[' + jsonStr.slice(0, jsonStr.lastIndexOf(',')) + ']';
    console.log(jsonStr);
    res.json(JSON.parse(jsonStr));
  });
  app.post(route, (req, res) => {
    let { body } = req;
    body = body || {};
    res.json({ extra: 'Logged to ' + logfile, ...body });
    fs.appendFileSync(logpath, JSON.stringify(body, null, '  ') + ',\n\n', 'utf-8');
  });
  help1 += `
    <li>POST ${route} -> Writes to the log file ${logfile}<br>(remember to send a request-body)</li>
  `;
  help2 += `<li>GET ${route}-see-log -> Shows the ${logfile} as JSON.</li>
  `;
});

// Add html/help page
app.get('/{*splat}', async (req, res) => {
  res.send(`
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: Verdana">
      <h1>Welcome to our REST-api</h1>
      <p>Current routes:</p>
      <ul>${help1}</ul>
      <ul>${help2}</ul>
    </body>
    </html>
  `);
});

// Start the web server
app.listen(port, () => console.log(`Listening on http://localhost:${port}`));
