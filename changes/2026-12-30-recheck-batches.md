## 2026-12-30 Recheck of rules that passed before 12-27, batches 2 on

Results by batch are in docs/check/recheck-1230*-findings.json (outcome: fixed, or open for the owner).

- **Batch 2 (1230a): talents, Core species, talent reminders, 204 items.** 187 Correct, 16 fixed, 1 open call. Play changes:
  Zero-G Combat makes untrained attackers' tasks harder in the GM's roller; Testing a Theory's re-roll shows for every department;
  the Terran talent Paranoia no longer sets off the Romulan ability's reminder; Bargain's re-roll is for the next Persuade
  task; Lead Investigator, Maintenance Specialist and Spacewalk show their second half.
- **Batch 3 (1230b): the species from the Species Sourcebook, 252 items.** 222 Correct, 30 fixed, all in the wording of an ability,
  talent or summary. The ones that change play as read: the Jem'Hadar shroud and Xahean camouflage end only when they
  attack or use a Prepare to drop them; Vau N'Akat heal only their own Injuries more easily; the Nausicaan talent's Threat
  is owed only in action scenes; Benzites set a die aside before rolling.
- **Batch 4 (1230c): NPCs, ships, ship talents, spaceframes, character creation, 24th century, adventures, 269 items.** 259 Correct,
  10 fixed (and the runabout, for the same line as the other small craft). No stat block number was wrong. Play changes as read: small craft can't use Reroute Power for a boost;
  Automatic Return's shuttles fly back to the ship; the Starfleet Officer card says how to make a specialist (Core p. 353);
  Thyran re-rolls his whole pool; the targ's Rush is a melee attack from any adjacent zone.
- With this, every rules entry in data/ has been rechecked since 12-27. What's left is code.
- **Batch 5 (1230d): code, the GM screen's cards, stations, ship fire, social, opposed, roller, attack, positions, 253 items.**
  200 Correct, 47 fixed, 6 open calls. Play changes: after a success, the pool (or Threat, for an adversary) can be spent with
  the roll's own Momentum, on the GM screen and the phones, and what isn't spent goes back; a counterattack and a ship's
  Defensive Fire reply can be paid the same way; a scan for weakness is used up by the next attack, hit or miss; the ship
  target's ticks don't carry over to a new target; an unarmed ship can ram; an NPC helm's Attack Pattern assists; Regenerate
  Shields and Regain Power rolled elsewhere cost the same; Area attacks and Warp can always succeed at a cost; Swarm;
  allied squads; an NPC pays social dice; each lie is seen through on its own.
- **Batch 6 (1230e): the rest of the code, 294 items.** 255 Correct, 33 fixed, 6 open calls. Play changes: Multi-Discipline
  gives a role's benefit everywhere (Ship's Doctor, Merchant, gear discounts, focus counts); a career's kit comes on top of a
  Communications Officer's or Bodyguard's, and a Security career carries a type-2; returning supporting characters can take
  Sourcebook species talents, and get Abundant Personnel's and Advanced Team Dynamics' extra improvements; a supervisory
  character starts each adventure with 1 Determination; maximum Stress follows Fitness; Stress to the group goes through the
  talents; Reach counts in social rolls; the Merchant's rarer items work without a hurry; a creature Staggered in its own turn
  loses the next one; the phone adds a Hyper-Agile target's Difficulty; Create a Trait also changes, strengthens or removes one.
- Tests: recheck1230 in gm_test.py and phone_test.py. All suites OK.
- **The recheck is done:** every item that passed before 12-27 has been checked again. The open calls, with a recommendation each,
  are in docs/check/rulings-to-ask-1230.md. Nothing here is on the live pages yet.
