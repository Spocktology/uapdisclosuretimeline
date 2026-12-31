# UAP Disclosure Timeline — Project Brief (for Claude Code)

Single-page, self-contained interactive timeline of US + international government UAP/UFO
disclosure events. No build step, no framework, no backend, no API keys baked into the app.

- **Repo**: https://github.com/Spocktology/uapdisclosuretimeline (GitHub account: `Spocktology`)
- **Live site**: https://spocktology.github.io/uapdisclosuretimeline/ (GitHub Pages, deploys
  automatically from `main` branch, no workflow file — it's the legacy GitHub-managed Pages build)
- **Local working copy**: `C:\Users\spock\MysticJourneys\uap-timeline-repo`
- **The entire app is one file**: `index.html` (~160KB). HTML + CSS + vanilla JS, data embedded
  in a JS array called `EVENTS` near the top of the `<script>` block. No `node_modules`, no
  package.json — there is nothing to `npm install`.
- Also embedded on the user's Zoho Sites business site (OurMysticJourneys.com) via `<iframe
  src="https://spocktology.github.io/uapdisclosuretimeline/">` — any URL/path changes break that.

## What this does
A daily-updated, sourced timeline from the Dec 2017 NYT AATIP story through the present —
PURSUE file-release tranches, AARO reports, congressional/parliamentary hearings, whistleblower
claims (Grusch, Elizondo, Stratton, Kirkpatrick), books, documentaries, and increasingly
international developments (Chile's SEFAA, Canada's Parliament, Japan, UK, Australia, etc).
It was previously kept up to date by a daily automated job (see "Automation" below) that no
longer applies once this moves to Claude Code — **that update cadence needs to be replaced**,
see the TODO at the bottom.

## Event entry schema (exact — do not deviate)
Entries live in the `EVENTS` array, one object per entry, comma-separated. Page JS sorts them
newest-first automatically — append new entries anywhere, order in the file doesn't matter.

```js
{date:"YYYY-MM-DD", title:"...", cat:"gov|leg|media|book|film|pursue", region:"us|world", status:"verified|unverified",
 desc:"1-3 sentence factual summary",
 sources:[["Link label","https://..."], ["Another label","https://..."]]},
```

- `cat` — gov (official government/agency, any country), leg (congressional/parliamentary,
  any country), media (whistleblower/journalism/political commentary), book, film (documentary),
  pursue (Dept. of War PURSUE file-release tranches specifically)
- `region` — `"us"` or `"world"`. Drives a live US/World/All toggle in the UI (default: All) plus
  a 🇺🇸/🌐 badge on every card. `"world"` = any non-US government, legislature, military, or
  foreign national's claim/case (Chile SEFAA/CEFAA, Canada's House of Commons SRSR committee/RCAF,
  Japan's Diet/defense ministry, UK MOD/RAF, Australia RAAF/Australian Skeptics, Brazil/Varginha,
  New Zealand Defence Force, France/GEIPAN, etc). Default to `"us"` only when the story is
  genuinely US-centric.
- `status` — `"verified"` = primary-sourced government/congressional document or confirmed
  official record. `"unverified"` = whistleblower claim, allegation, political commentary, or
  journalism not independently confirmed officially — even if widely reported. This is a hard
  rule the user cares about: official and claimed events must stay visually distinguishable.
- **Quote escaping**: internal quotes use a single backslash escape (`\"`). NEVER double-escape
  (`\\\"`) — this is the #1 recurring bug in this project and breaks the page silently (the
  array fails to `eval`/parse and the whole timeline goes blank). If a patch/edit tool ever
  introduces a doubled backslash before a quote, that's the first thing to check.

## Mandatory validation before every commit
Run this and confirm it prints `OK` — never commit/push index.html without it:

```bash
node -e "const fs=require('fs');const html=fs.readFileSync('index.html','utf8');const m=html.match(/const EVENTS = (\[[\s\S]*?\n\]);/);if(!m){console.log('FAIL: no match');process.exit(1)}try{const e=eval(m[1]);const missing=e.filter(x=>!x.region);if(missing.length){console.log('FAIL: missing region on',missing.length,'entries');process.exit(1)}console.log('OK',e.length,'events')}catch(err){console.log('FAIL:',err.message);process.exit(1)}"
```

If it fails: it's almost always (a) a doubled backslash before a quote, or (b) a missing
`region` field on a new entry. Grep for both before anything else.

## Git / push setup
The remote `origin` currently has a GitHub Personal Access Token (PAT, scope `repo` only)
embedded directly in the HTTPS URL (`https://<user>:<PAT>@github.com/...`), because this repo's
`credential.helper` hangs indefinitely in this environment (it shells out to open an editor —
confirmed red herring, NOT a network issue; bypass with `git -c credential.helper=` per command,
or `git config --local --unset-all credential.helper && git config --local --add
credential.helper ""` to fix permanently).

**For Claude Code**: that embedded PAT is tied to this machine/session and should be rotated
rather than reused blind — generate a fresh PAT at https://github.com/settings/tokens scoped to
`repo` only, and either embed it in the remote URL the same way, or configure `gh auth login` /
a credential helper Claude Code can use non-interactively in its own environment. The old PAT
should be revoked once the new one is confirmed working, since it has been visible in plaintext
across prior chat sessions.

## Deploy behavior / known flakiness
GitHub's legacy Pages build (no Actions workflow file in this repo) occasionally times out or
gets stuck "queued" for several minutes — this is GitHub-side infra flakiness, unrelated to
content correctness. Check `GET /repos/Spocktology/uapdisclosuretimeline/actions/runs` with the
PAT; if the run for your latest commit SHA isn't `completed`/`success` after ~2 minutes, an
empty retrigger commit (`git commit --allow-empty -m "Retrigger Pages build" && git push`)
reliably kicks off a fresh run. A stuck queued run generally can't be cancelled via the API.
Always re-poll and confirm `success` before telling the user it's live.

## Duplicate-entry triage
Before adding a "new" event, `grep -n` the repo for the key surname/term (e.g. `Barber`,
`Kirkpatrick`, `SEFAA`) — many stories are already folded into an existing entry's `desc`/
`sources` as follow-up coverage. A deadline arriving with no reported outcome is not a new event.

## Good source list for finding new entries
- war.gov/ufo — authoritative PURSUE tranche list/dates (`cat:"pursue"`, `status:"verified"`)
- liberationtimes.com, declassifiedtoday.com, thedisclosureage.com, uapnewscenter.com
- disclosurediaries.com weekly updates — good gap-check against the timeline
- International: uaprad.org/briefing (international roundups), disclosure.zone/archives
  (per-country state-archive index), SEFAA/DGAC Chile (dgac.gob.cl), Canada's House of Commons
  SRSR committee page (Sky Canada Project study)
- AARO: aaro.mil/Congressional-Press-Products/

## Standing user preferences (apply to all future edits)
- Official/government events and unverified whistleblower/media claims must stay visually and
  structurally distinct — never blur `status` to make a claim look official.
- Psionics/CE5 content is explicitly EXCLUDED from this timeline by the user's direct
  instruction — do not add entries about remote-viewing-style "calling in" UFOs/CE5 protocols.
- No third-party SaaS timeline widgets, no backend, no API keys in the shipped page — keep it a
  single self-contained static file the user can host anywhere for free.
- Self-correct factual date errors rather than inventing events to match a user's mistaken
  recollection (e.g. a past correction: there was no 2018 DoD UAP-video acknowledgment; the real
  first official confirmation was Navy spokesman Gradisher's Sept 2019 statement).

## TODO for Claude Code setup
1. **Replace the daily update job.** This was previously run by a Hermes cron job (daily 9am
   America/Phoenix) with a long prompt instructing: git pull → find latest date in EVENTS → run
   a US search pass AND a separate international/"world" search pass → add new sourced entries
   with the schema above → validate → commit → push → never leave uncommitted/broken state. If
   Claude Code has its own scheduling, recreate an equivalent recurring task; otherwise this needs
   an external scheduler (e.g. Windows Task Scheduler invoking `claude -p "<prompt>"` headless in
   this directory) pointed at a prompt file capturing the above steps.
2. **Rotate the GitHub PAT** as noted above before relying on this for pushes.
3. Decide whether the old Hermes cron job (job name "UAP Disclosure Timeline Updater") should be
   disabled to avoid two systems committing to the same repo — recommend disabling it once
   Claude Code's equivalent is confirmed working, to avoid duplicate/competing commits.
