const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const m = html.match(/const EVENTS = (\[[\s\S]*?\n\]);/);
if (!m) { console.log('FAIL: no match'); process.exit(1); }

const ALLOWED = {
  cat: ['gov', 'leg', 'media', 'book', 'film', 'pursue'],
  region: ['us', 'world'],
  status: ['verified', 'unverified'],
};

try {
  const events = eval(m[1]);
  const problems = [];
  for (const ev of events) {
    const label = `${ev.date} ${ev.title}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.date) || isNaN(Date.parse(ev.date))) problems.push(`bad date: ${label}`);
    if (!ev.title || !ev.desc) problems.push(`missing title or desc: ${label}`);
    for (const [key, values] of Object.entries(ALLOWED)) {
      if (!values.includes(ev[key])) problems.push(`bad ${key} "${ev[key]}": ${label}`);
    }
    if (!Array.isArray(ev.sources) || !ev.sources.length) problems.push(`no sources: ${label}`);
    else if (!ev.sources.every(s => s[0] && /^https?:\/\//.test(s[1]))) problems.push(`bad source link: ${label}`);
  }
  if (problems.length) {
    console.log('FAIL:\n' + problems.join('\n'));
    process.exit(1);
  }
  console.log('OK', events.length, 'events');
} catch (err) {
  console.log('FAIL:', err.message);
  process.exit(1);
}
