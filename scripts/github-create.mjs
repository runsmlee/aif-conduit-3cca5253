import https from 'https';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

const data = JSON.stringify({
  name: 'aif-conduit-3cca5253',
  description: 'Conduit',
  private: false
});

const options = {
  hostname: 'api.github.com',
  path: '/user/repos',
  method: 'POST',
  headers: {
    'Authorization': `token ${GITHUB_TOKEN}`,
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    'User-Agent': 'node'
  }
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    const result = JSON.parse(body);
    console.log(`Status: ${res.statusCode}`);
    console.log(`Message: ${result.message || result.full_name || 'created'}`);
    if (result.full_name) console.log(`Repo: ${result.full_name}`);
  });
});

req.on('error', (e) => console.error(`Error: ${e.message}`));
req.write(data);
req.end();
