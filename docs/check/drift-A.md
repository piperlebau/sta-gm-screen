# Accuracy check: drift set A (changed talent and species-ability texts, homemade NPC species copies)
Checked by Claude Opus 5.5, 2026-12-18.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| npcs_homemade2.json[8].special[0] The Voice of the Founders (species) | Species 112 | Correct |  |  |  |
| npcs_homemade2.json[21] Gorn Mercenary (notes) | A&A 64 | Correct |  |  |  |
| npcs_homemade2.json[22] Tholian Envoy (notes) | A&A 96 | Correct |  |  |  |
| npcs_homemade3.json[10] The Borg Queen (notes) | A&A 40 | Correct |  |  |  |
| npcs_homemade3.json[11].special[0] Borg Implants (species), on Hugh | Species 76-77 | Page | Says the implant list is "on p. 77" without naming a book. In this app an unnamed page reads as the Core Rulebook (the same NPC files write "Core p. 156" elsewhere), and Core p. 77 is the Spacetime and Subspace chapter. | The Borg implants sidebar is on p. 77 of the Species Sourcebook (ability itself on p. 76). The rest of the text matches: Cyborg, cybernetic talents, one to three implants, +1 Difficulty per implant on Medicine tasks on you and the same rise to the complication range of social tasks, may drop one implant at a milestone in addition to other changes. | You are a Cyborg and may take cybernetic talents. Choose one to three Borg implants (the list is in the Species Sourcebook, p. 77). Medicine tasks on you are harder by 1 Difficulty for each implant, and social tasks have their complication range raised by the same. When you reach a milestone, you may remove one implant on top of your other changes. |
| npcs_homemade3.json[40].special[0] At All Costs (species) | Species 105 | Correct |  |  |  |
| npcs_homemade3.json[41].special[0] At All Costs (species) | Species 105 | Correct |  |  |  |
| npcs_homemade3.json[42].special[0] At All Costs (species) | Species 105 | Correct |  |  |  |
| species_a.json[4].talents[1] Verbal Warfare | 19 | Correct |  |  |  |
| species_a.json[6].ability Gelatinous Form | Species 22 | Correct |  |  |  |
| species_a.json[7].ability Rock Hard | Species 24 | Correct |  |  |  |
| species_a.json[9].talents[0] Disarming Nature | 29 | Correct |  |  |  |
| species_a.json[10].talents[1] Three-Dimensional Thinking | 31 | Correct |  |  |  |
| species_a.json[16].ability Visual Spectrum | Species 42 | Correct |  |  |  |
| species_a.json[19].talents[0] Communal | 49 | Correct |  |  |  |
| species_a.json[23].talents[0] Augmented Immunity | 57 | Correct |  |  |  |
| species_a.json[24].talents[1] Victory is Life! | 59 | Correct |  |  |  |
| species_a.json[25].ability Intense Defiance | Species 60 | Correct |  |  |  |
| species_a.json[26].talents[1] Threat Awareness | 63 | Correct |  |  |  |
| species_b.json[0].ability Deep Determination | Species 68 | Correct |  |  |  |
| species_b.json[1].ability Natural Balance | Species 70-71 | Correct |  |  |  |
| species_b.json[4].talents[0] Collective Insights | 77 | Correct |  |  |  |
| species_b.json[4].talents[1] The Pursuit of Perfection | 77 | Correct |  |  |  |
| species_b.json[5].talents[0] Into the Breach | 79 | Correct |  |  |  |
| species_b.json[5].talents[1] Put Your Hearts into It | 79 | Correct |  |  |  |
| species_b.json[7].talents[1] Inner Workings | 83 | Correct |  |  |  |
| species_b.json[13].talents[0] Familiar with Suffering | 95 | Correct |  |  |  |
| species_b.json[16].talents[1] Peaceful Existence | 101 | Correct |  |  |  |
| species_b.json[18].ability At All Costs | Species 105 | Correct |  |  |  |
| species_b.json[18].talents[1] Particle Engineering | 105 | Correct |  |  |  |
| species_b.json[19].talents[1] Infectious Nature | 107 | Correct |  |  |  |
| species_b.json[20].talents[2] Paranoia | 109 | Correct |  |  |  |
| species_b.json[22].ability The Voice of the Founders | Species 112-113 | Correct |  |  |  |
| species_b.json[23].talents[1] Technopathy | 115 | Correct |  |  |  |
| species_b.json[25].ability Calm Under Pressure | Species 118 | Correct |  |  |  |
| species_b.json[28].talents[1] Cold-Blooded Supremacy | 125 | Correct |  |  |  |
| species_b.json[29].talents[1] See All, Admit Nothing | 127 | Unclear in the book | The once-per-mission truth needs this talent to have already put Momentum in the pool earlier in the mission (old text said the same: "added Momentum this way"). | p. 127: the second sentence only asks that you have added one or more Momentum to the group pool earlier that mission; it does not say the Momentum must come from this talent. Reading 1 (the app's): it means Momentum added through this talent, since the sentence follows the NPC-complication clause. Reading 2 (literal): any Momentum you have added to the pool counts, including ordinary saved Momentum, which makes the condition easy to meet. No other passage settles it. | Each NPC complication lets you put 1 Momentum in the group pool. Once in a mission, if you have already put Momentum in the group pool earlier in the mission (the book doesn't say whether it must come from this talent; GM's call), you may pay 2 Momentum (Immediate) to create a truth: an advantage drawn from a trivial detail you noticed. |
| talents.json[25] Proud and Honorable | 151 | Correct |  |  |  |
| talents.json[28] Chosen Speaker | 151 | Correct |  |  |  |
| talents.json[32] Abrupt Insights | 152 | Correct |  |  |  |
| talents.json[39] Resolute | 152 | Correct |  |  |  |
| talents.json[50] Joined | 154 | Correct |  |  |  |
| talents.json[54] Nerve Pinch | 154 | Correct |  |  |  |
| talents.json[80] Attack Run | 158 | Correct |  |  |  |
| talents.json[81] Covering Advance | 158 | Correct |  |  |  |
| talents.json[93] Starship Expert | 159 | Incomplete | Triggers on a Conn task to "identify or understand a type of starship". | p. 159: the bonus comes on a Conn task to identify a type of starship, or to understand a starship of an unknown kind. A task to study a ship type you already know is covered only if it is identifying it; the app's wording lets any study of a known type qualify. (The change from "succeed at" to "take" is right: the book says take.) | When you take a Conn task to identify a type of starship, or to make sense of an unfamiliar kind of starship, you gain 1 bonus Momentum, usable only for Obtain Information or toward Create Trait for a known or observed weakness of that ship. |
| talents.json[94] Strafing Run | 159 | Correct |  |  |  |
| talents.json[100] In the Nick of Time | 159 | Correct |  |  |  |
| talents.json[104] Miracle Worker | 160 | Correct |  |  |  |
| talents.json[106] Past the Redline | 160 | Correct |  |  |  |
| talents.json[121] Lead Investigator | 162 | Correct |  |  |  |
| talents.json[130] Baffling Briefing | 162 | Correct |  |  |  |
| talents.json[140] Rapid Hypothesis | 163 | Correct |  |  |  |

## Summary
53 items: Correct 50, Page 1, Incomplete 1, Unclear in the book 1, Wrong 0, Not in this book 0, Copied 0.

- npcs_homemade3.json[11].special[0] Borg Implants (Hugh), Page: "the list is on p. 77" names no book; it is Species Sourcebook p. 77 (Core p. 77 is unrelated). Add the book name.
- talents.json[93] Starship Expert, Incomplete: the "understand" trigger is for a starship of an unknown kind (Core p. 159); the app lets any known type qualify.
- species_b.json[29].talents[1] See All, Admit Nothing, Unclear in the book: Species p. 127 asks only that you added Momentum to the group pool earlier in the mission, not that it came from this talent; the app takes the narrow reading.

Copy scan: every `new` text was compared word by word against the Core and Species Sourcebook; the longest shared run is 9 words (Strafing Run), so nothing reaches the 12-word Copied line. The rewordings checked for lost conditions ("may" turned automatic, limits, triggers) kept them all, apart from the Starship Expert point, which the old text shared.
