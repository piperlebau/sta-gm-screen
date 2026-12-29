# Cast tracker: plan (12-28)

Two separate campaign-long lists. Nothing is built yet. Mockup on the design canvas first, then her yes.

## Supporting cast (players and GM)
**Her decisions, 12-28**
- Players browse the list on their phones and tap "Play"; the GM approves.
- A supporting character who dies disappears from the players' list. The GM still sees them.

**From the book**
- They belong to the whole group; a player picks one at the start of a scene (Core p. 144).
- Introducing one counts against the ship's Crew Support for the adventure. One made earlier doesn't count until
  introduced (p. 146). So the list shows which are in play this mission and how much Crew Support is left, and the GM's
  approval introduces the character by the existing path in support.js.
- Someone introduced in an earlier adventure gets an improvement, and the player introducing them chooses it (p. 146).
- Some cost more or nothing (supervisory 2, p. 147; department pools and holograms, support.js), and a ship with a Ship's
  Doctor can't bring in medical ones (p. 137). The list must show these.

**Lead's defaults, to show her in the mockup**
- Each entry is a short card: name, role, species, best departments. Tap it for the full sheet.
- Both lists open from NPCs. The GM can write notes on supporting characters too.
- "Play" is off, with the reason, when Crew Support is used up or another player is playing them.

## Recurring NPCs (GM only, no player view: her call 12-27)
**Her decisions, 12-28**
- An NPC joins the list only when the GM taps to keep them.
- Besides their stats, the app remembers: the missions they were in, how they feel about the crew, where things stand
  now, and the GM's private notes.

**Lead's defaults, to show her in the mockup**
- Missions are filled in by the app when a kept NPC is in a scene; the other three are typed.
- A kept NPC can be put back into a scene from the list.
- local/server.js must never send this list to a phone: add a check to the privacy tests.
