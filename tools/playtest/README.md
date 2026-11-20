# Playtest rounds

How we work (owner's decision, 2026-11-20): Claude is project manager, designer and developer in one session. Separate
playtester agents are used only for playtest rounds (fresh eyes), and occasionally for an independent check. Mockups only
for big new screens or layout changes; fixes and small changes are built directly and shown as screenshots.

## Running a round
1. Copy the kit outside the repo: `mkdir -p /tmp/pt/kit /tmp/pt/reports && cp tools/playtest/start_server.sh /tmp/pt/kit/`.
2. Start one agent per persona (below), in the background, each with its own name and port (8811-8814).
   Each starts a private server copy: `/tmp/pt/kit/start_server.sh <name> <port>` (prints GM and player addresses and how to stop it).
   GM pages: http://127.0.0.1:PORT/ ; player pages: the LAN address. Separate Playwright contexts (Chrome at /usr/bin/google-chrome).
3. Each writes /tmp/pt/reports/<name>.md and saves screenshots in /tmp/pt/<name>/shots/. Copy reports somewhere permanent after.
4. Merge findings into one ranked list, check the big claims against code and rulebook, then plan fixes with the owner.

Agents use a lot of the owner's usage allowance (about 150-250k tokens each per round). Don't run more than four at once.

## Personas (owner-approved)
1. new-player: first time playing STA, phone 390x844; joins, builds a character, answers a GM roll request, takes a hit.
2. veteran-player: knows STA 2e well, phone; checks dice maths, costs, Determination, attacks and injuries against the book, counts wasted taps.
3. veteran-gm: experienced GM, laptop 1366x768; runs a real scene (library NPCs, spaceframe ship, combat, extended task, ship exchange), counts clicks.
4. new-gm: first-time GM, laptop; from first launch, gets two friends on phones, asks for a roll, adds an enemy, notes every "what now?".

Every brief says: the repo is read-only for them; never paste rulebook text (page numbers and own words only); report anything
GM-only that reaches a phone as a blocker; report format: what I did / where I got stuck (severity, screenshot) / bugs / what
worked / top 5 changes. The round-1 reports are summarised in CHANGELOG.md (2026-11-20 entries).
