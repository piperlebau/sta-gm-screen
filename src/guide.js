// ---- Guide mode on the GM screen: injuries, ship damage and extended tasks as instructions
const guideOn = () => !!state.guide;
function guideHit(c) {
  const sevIn = num("hSev", 3),
    p = pierced() ? 0 : c.protection || 0;
  const who =
    c.kind === "minor" || (c.kind === "support" && !c.stressMax)
      ? c.name + " cannot avoid Injuries: any hit that lands Defeats them."
      : isCrew(c)
        ? c.name +
          " can avoid it by marking Stress equal to the severity (Stress now " +
          c.stress +
          " of " +
          c.stressMax +
          "). If that would go past " +
          c.stressMax +
          ", fill the track and take a complication instead. With the track already full, they cannot avoid it."
        : c.kind === "notable"
          ? c.name +
            " can avoid it once per scene by spending Threat equal to the severity, from Personal Threat (" +
            (c.pthreat || 0) +
            ") first, then the pool." +
            (c.avoided ? " They have already avoided one this scene." : "")
          : usesThreat(c)
            ? c.name +
              " can avoid it by spending Threat equal to the severity, from Personal Threat (" +
              (c.pthreat || 0) +
              ") first, then the pool."
            : c.name + " takes the Injury.";
  return guideList(
    [
      "Severity: " + sevIn + (p ? ", less Protection " + p + " (never below 1)." : "."),
      who,
      "If it is not avoided, the " + $("#hType").value + " Injury lands and " + c.name + " is Defeated.",
      "Mark it yourself: the Stress buttons on the card, and Back up when they recover."
    ],
    "Core pp. 277 and 290 to 292."
  );
}
function guideShip(c) {
  const half = c.shieldsMax / 2,
    quarter = c.shieldsMax / 4,
    sysDead = Math.ceil(c.scale / 2);
  return guideList(
    [
      "Damage: " +
        num("sdDmg", 1) +
        ", less Resistance " +
        c.resistance +
        (num("sdRes", 0) ? " plus " + num("sdRes", 0) : "") +
        ($("#sdPierce").checked ? " (Piercing: skip this)" : "") +
        ", never below 1.",
      "Shields are " +
        c.shields +
        " of " +
        c.shieldsMax +
        ". Subtract the damage." +
        (c.shields === 0 ? " They are already down, so this is a breach instead." : ""),
      "Dropping below " +
        half +
        " (half) makes the ship Shaken. Dropping below " +
        quarter +
        " (a quarter) is Shaken again, or a breach if this hit already Shook it. Reaching 0 is a breach.",
      c.side === "gm"
        ? "Shaken NPC ships brace for impact: no major action on their next turn."
        : "Shaken: the captain picks one of these, or rolls 1d20 for it (re-rolling 19 and 20). 1 to 6: brace for impact. 7 to 12: Reserve Power is lost and the next Regain Power task is +1 Difficulty. 13 to 18: the ship takes a complication.",
      "Breach: roll 1d20 for the system. 1 Communications, 2 Computers, 3 to 6 Engines, 7 to 9 Sensors, 10 to 17 Structure, 18 to 20 Weapons.",
      "A system with " + sysDead + " or more breaches is destroyed. More than " + c.scale + " breaches in total is critical damage.",
      "Change the shields yourself with the buttons on the ship's card."
    ],
    "Core pp. 309 to 311."
  );
}
function guideTrack(t) {
  return guideList(
    isC(t)
      ? [
          "Impact is " + t.impact + ", less Resistance " + t.res + ", never below 1.",
          "Add 1 for each Threat spent to worsen it, at most 3.",
          "Fill that many boxes with +."
        ]
      : [
          "Impact is the department rating used (the ship's, if it assisted), less Resistance " + t.res + ", never below 1.",
          "Add 1 for each 2 Momentum spent on extra progress. Take away 1 for each complication used against it.",
          "Fill that many boxes with +." + (t.bt ? " Reaching a marked box is a breakthrough: decide what changes." : "")
        ],
    "Core pp. 271 to 272."
  );
}
