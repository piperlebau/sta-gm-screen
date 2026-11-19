// ---- Guide mode: the steps with this roll's numbers filled in; the results are left to you (shared by GM and player pages)
function guideList(items, pages) {
  return (
    '<ol class="guide">' +
    items
      .filter(Boolean)
      .map(x => "<li>" + esc(x) + "</li>")
      .join("") +
    '</ol><p class="sub">' +
    esc(pages) +
    " Nothing is recorded in Guide mode: change Momentum, Threat and the sheets yourself.</p>"
  );
}
function guideRollSteps(g) {
  const a = g.attack;
  return guideList(
    [
      "Roll " +
        g.n +
        "d20" +
        (g.buy
          ? ": 2, plus " + g.buy + " bought for " + g.cost + (g.crew ? " Momentum (add Threat for any you cannot pay)." : " Threat.")
          : "."),
      g.po ? "Before rolling, spend 1 Determination and set one die to 1." : "",
      "Target number " + g.target + (g.tlabel ? " (" + g.tlabel + ")" : "") + ". Each die at or under it is 1 success.",
      g.focus ? "A focus applies: each die at or under " + g.dept + " is 2 successes instead, and so is a 1." : "A 1 is 2 successes.",
      g.range > 1 ? "Each die showing " + (21 - g.range) + " or higher is a complication." : "Each 20 is a complication.",
      g.at
        ? (g.aname || "The assist") +
          " rolls 1d20 against " +
          g.at +
          "; at or under " +
          g.ad +
          " is 2 successes. Its successes only count if the main roll scores at least 1."
        : "",
      "Count your successes. You need " +
        g.diff +
        (g.tmod ? " (that includes " + (g.tmod > 0 ? "+" : "") + g.tmod + " from traits)" : "") +
        ". Each success over that is 1 Momentum" +
        (g.crew ? ": save it to the pool or spend it." : "; an NPC can keep it by adding it to Threat."),
      "If you fall short, the GM may offer success at a cost.",
      g.ship
        ? "If it hits: " +
          g.ship.weapon +
          ", damage " +
          g.ship.dmg +
          "." +
          (g.ship.vers ? " Versatile gives " + g.ship.vers + " bonus Momentum." : "") +
          " Each +1 damage costs " +
          g.ship.cost +
          " Momentum. " +
          (g.ship.extra ? g.ship.extra + " " : "") +
          "Then use Take damage on " +
          g.ship.target +
          "'s card."
        : "",
      a
        ? "If it hits: " +
          a.weapon +
          ", " +
          (a.deadly ? "Deadly" : "Stun") +
          " severity " +
          a.sev +
          ". Each +1 severity costs " +
          (a.intense ? 1 : 2) +
          " Momentum, at most +2." +
          (a.deadly ? (a.crew ? " Choosing Deadly adds 1 Threat." : " Choosing Deadly costs 1 Threat.") : "") +
          " Then work out the Injury on " +
          a.target +
          "."
        : ""
    ],
    a ? "Core pp. 254 to 256 and 290." : g.ship ? "Core pp. 254 to 256, 226 to 229 and 306 to 307." : "Core pp. 254 to 256."
  );
}
