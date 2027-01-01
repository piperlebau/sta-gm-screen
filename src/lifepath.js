// ---- the Lifepath rules (Core pp. 97 to 141), with no page state: everything worked out from a draft d.
// makeLifepath(LP, SPECIES) gives the builder its rules; tools/rules_test.js tests them in seconds.
function makeLifepath(LP, SPECIES, TALENTS) {
  const A = LP.attributes,
    D = LP.departments,
    F = LP.final;
  const spOf = id => SPECIES.find(s => s.id === id);
  // species bonuses: fixed attributes, or a choice
  function spBonus(s) {
    if (!s) return {fixed: [], choose: 0, from: []};
    const t = String(s.attributes || "").toLowerCase(),
      names = A.filter(a => t.includes(a));
    if (/any three|any 3/.test(t)) return {fixed: [], choose: 3, from: A.slice()};
    const ei = t.indexOf("either");
    if (ei >= 0) return {fixed: names.filter(a => t.indexOf(a) < ei), choose: 1, from: names.filter(a => t.indexOf(a) > ei)};
    return {fixed: names, choose: 0, from: []};
  }
  const spAttrs = (s, picks) => {
    const b = spBonus(s);
    return b.fixed.concat((picks || []).slice(0, b.choose));
  };
  const choiceOf = (v, picked) => (Array.isArray(v) ? (v.includes(picked) ? picked : null) : v === "any" ? picked : v);
  // over-limit points come off; if several sit at the cap, all but the kept one drop by 1 (one = false: several may sit
  // at it, as with Untapped Potential, the owner's ruling on p. 127: only the ceiling drops)
  function limits(o, max, keep, one = true) {
    const cut = {};
    let points = 0;
    Object.keys(o).forEach(k => {
      if (o[k] > max) {
        cut[k] = o[k] - max;
        points += cut[k];
      }
    });
    const atMax = Object.keys(o).filter(k => o[k] >= max);
    if (one && atMax.length > 1) {
      const k = atMax.includes(keep) ? keep : atMax[0];
      atMax
        .filter(x => x !== k)
        .forEach(x => {
          cut[x] = (cut[x] || 0) + 1;
          points++;
        });
    }
    return {cut, points, atMax};
  }
  function envAttrOpts(d, env, sp) {
    if (!env) return [];
    if (Array.isArray(env.attr)) return env.attr;
    if (env.attr.special === "speciesAttr") return sp ? spAttrs(sp, d.species.pick) : [];
    if (env.attr.special === "otherSpecies") {
      const o = spOf(d.env.other);
      if (!o) return [];
      const b = spBonus(o);
      return b.choose ? (b.from.length ? b.from : A) : b.fixed;
    }
    return [];
  }
  // everything worked out from the choices so far: numbers, where each point came from, and what still needs choosing (issues by step)
  function derive(d, camp) {
    const at = Object.fromEntries(A.map(a => [a, 7])),
      dp = Object.fromEntries(D.map(x => [x, 1])),
      src = {at: {}, dp: {}};
    const add = (o, k, n, why, key) => {
      if (!k || !(k in o)) return;
      o[k] += n;
      (src[key][k] = src[key][k] || []).push((n > 0 ? "+" : "") + n + " " + why);
    };
    const r = {values: [], focuses: [], traits: [], talentsAuto: [], spTalents: [], issues: {}, at, dp, src};
    const need = (st, msg) => (r.issues[st] = r.issues[st] || []).push(msg);
    const sp = spOf(d.species.id);
    if (!sp) need("species", "Choose a species.");
    else {
      const b = spBonus(sp);
      spAttrs(sp, d.species.pick).forEach(a => add(at, a, 1, sp.name, "at"));
      if ((d.species.pick || []).length < b.choose)
        need(
          "species",
          "Choose " + (b.choose - (d.species.pick || []).length) + " more attribute" + (b.choose > 1 ? "s" : "") + " for your species."
        );
      r.traits.push(sp.trait || sp.name);
      // talents the species ability grants, free (rules.js abilityTalents): a Betazoid picks Telepathy or Empathy (R66)
      const ag = abilityTalents(sp, d.species.tele);
      r.spTalents = ag.got;
      if (ag.left) need("species", "Choose " + ag.from.join(" or ") + ": your species ability gives you one.");
      if (!campSpeciesOk(camp, sp)) need("species", sp.name + " isn't in your GM's campaign. Choose another, or ask your GM.");
      // mixed heritage (Core p. 99): the other parent's species adds its trait and counts for talent requirements; the
      // attributes and the Species Ability are the primary species' alone
      const sp2 = d.species.mix && d.species.mix !== sp.id ? spOf(d.species.mix) : null;
      if (sp2) {
        r.traits.push(sp2.trait || sp2.name);
        r.species2 = sp2;
        if (!campSpeciesOk(camp, sp2)) need("species", sp2.name + " isn't in your GM's campaign. Choose another, or ask your GM.");
      }
    }
    const env = LP.environments.find(x => x.id === d.env.id);
    if (env && !campEnvOk(camp, env)) need("env", env.name + " isn't in your GM's campaign. Choose another environment, or ask your GM.");
    if (!env) need("env", "Choose an environment.");
    else {
      const opts = envAttrOpts(d, env, sp);
      if (!opts.includes(d.env.attr)) need("env", "Choose an attribute.");
      else add(at, d.env.attr, 1, env.name, "at");
      if (env.attr && env.attr.special === "otherSpecies" && !d.env.other) need("env", "Choose the species that raised you.");
      if (!env.dept.includes(d.env.dept)) need("env", "Choose a department.");
      else add(dp, d.env.dept, 1, env.name, "dp");
      r.values.push(d.env.value || "");
    }
    const up = LP.upbringings.find(x => x.id === d.upb.id);
    if (!up) need("upb", "Choose an upbringing.");
    else {
      if (!d.upb.mode) need("upb", "Choose whether you accepted or rebelled.");
      else Object.entries(up[d.upb.mode]).forEach(([a, n]) => add(at, a, n, up.name, "at"));
      if (!up.dept.includes(d.upb.dept)) need("upb", "Choose a department.");
      else add(dp, d.upb.dept, 1, up.name, "dp");
      if (!d.upb.focus) need("upb", "Name a focus.");
      r.focuses.push(d.upb.focus || "");
    }
    const c = LP.careers.find(x => x.id === d.car.id);
    if (c && !campCareerOk(camp, c)) need("car", c.name + " isn't in your GM's campaign. Choose another career path, or ask your GM.");
    if (!c) need("car", "Choose a career path.");
    else {
      const pts = Object.entries(d.car.attrs || {}).filter(([, n]) => n > 0),
        sum = pts.reduce((s, [, n]) => s + n, 0);
      if (sum !== 3 || !(pts.length === 3 || (pts.length === 2 && pts.some(([, n]) => n === 2))))
        need("car", "Spend 3 attribute points: +1 to three attributes, or +2 and +1.");
      if (c.attrNeed && !pts.some(([a]) => c.attrNeed.includes(a)))
        need("car", "At least one of those must be " + c.attrNeed.map(cap).join(" or ") + ".");
      pts.forEach(([a, n]) => add(at, a, n, c.name, "at"));
      const mj = d.car.major,
        mn = (d.car.minors || []).filter(x => x !== mj);
      if (!c.major.includes(mj)) need("car", "Choose your major department.");
      else add(dp, mj, 2, c.name + " (major)", "dp");
      if (mn.length !== 2) need("car", "Choose two other departments for +1.");
      mn.forEach(x => add(dp, x, 1, c.name, "dp"));
      // civilian careers may move 1 point between two departments this step didn't raise (pp. 125 and 126)
      if (c.swap && d.car.swapFrom && d.car.swapTo) {
        const raised = [mj].concat(mn);
        if (raised.includes(d.car.swapFrom) || raised.includes(d.car.swapTo) || d.car.swapFrom === d.car.swapTo)
          need("car", "The optional move must take from and give to departments this step didn't raise. Pick it again.");
        else {
          add(dp, d.car.swapFrom, -1, c.name + " (moved)", "dp");
          add(dp, d.car.swapTo, 1, c.name + " (moved)", "dp");
        }
      }
      if (c.cap4 && D.some(x => dp[x] > 4))
        need(
          "car",
          // the Diplomatic Corps always raises Command (p. 124): with Command from both earlier steps it can't be taken
          c.major.length === 1 && dp[mj] > 4
            ? cap(mj) + " would be " + dp[mj] + ", and the limit at this step is 4. Choose a different career path, or change the department on your Environment or Upbringing step."
            : "This career doesn't allow any department above 4 at this step. Pick different departments."
        );
      if ((d.car.focuses || []).filter(Boolean).length < 3) need("car", "Name three focuses.");
      r.focuses.push(...(d.car.focuses || []).slice(0, 3));
      r.traits.push(d.car.trait || c.trait);
      if (c.trait2 && d.car.trait2) r.traits.push(d.car.trait2); // the Sciences track's specialty, beside Starfleet Officer (Core p. 122)
      r.values.push(d.car.value || "");
    }
    const ex = LP.experience.find(x => x.id === d.exp.id);
    if (!ex) need("exp", "Choose your experience.");
    else {
      r.values.push(d.exp.value || "");
      if (ex.talent) r.talentsAuto.push(ex.talent);
      if (sp && sp.exp && ex.id !== sp.exp) need("exp", sp.name + "s are always " + LP.experience.find(x => x.id === sp.exp).name + "s. Choose " + LP.experience.find(x => x.id === sp.exp).name + "."); // Species p. 74
      if (ex.id === "novice" && !d.exp.untapped) need("exp", "Pick the attribute for Untapped Potential.");
    }
    (d.ev || []).slice(0, 2).forEach((e, i) => {
      const E = LP.careerEvents.find(x => x.id === e.id);
      if (!E) {
        need("ev", "Choose career event " + (i + 1) + ".");
        return;
      }
      const st = campEventStatus(camp, E, d.fin.age);
      if (!st.ok) need("ev", E.name + ": " + st.why);
      const a = choiceOf(E.attr, e.attr),
        x = choiceOf(E.dept, e.dept);
      if (!A.includes(a)) need("ev", "Choose the attribute for " + E.name + ".");
      else add(at, a, 1, E.name, "at");
      if (!D.includes(x)) need("ev", "Choose the department for " + E.name + ".");
      else add(dp, x, 1, E.name, "dp");
      if (!e.focus) need("ev", "Name a focus for " + E.name + ".");
      r.focuses.push(e.focus || "");
      if (e.trait) r.traits.push(e.trait);
    });
    // finishing touches: bring things within the limits, then +2 attributes and +2 departments
    const untapped = d.exp.id === "novice",
      aMax = untapped ? F.untappedAttrMax : F.attrMax,
      dMax = untapped ? F.untappedDeptMax : F.deptMax;
    r.aMax = aMax;
    r.dMax = dMax;
    r.fixA = limits(at, aMax, d.fin.keepA, !untapped);
    r.fixD = limits(dp, dMax, d.fin.keepD, !untapped);
    r.preAt = {...at};
    r.preDp = {...dp};
    Object.entries(r.fixA.cut).forEach(([a, n]) => add(at, a, -n, "over the limit", "at"));
    Object.entries(r.fixD.cut).forEach(([x, n]) => add(dp, x, -n, "over the limit", "dp"));
    (d.fin.moveA || []).slice(0, r.fixA.points).forEach(a => add(at, a, 1, "moved point", "at"));
    (d.fin.moveD || []).slice(0, r.fixD.points).forEach(x => add(dp, x, 1, "moved point", "dp"));
    [...new Set(d.fin.plusA || [])].slice(0, 2).forEach(a => add(at, a, 1, "finishing touches", "at"));
    [...new Set(d.fin.plusD || [])].slice(0, 2).forEach(x => add(dp, x, 1, "finishing touches", "dp"));
    if ((d.fin.moveA || []).length < r.fixA.points)
      need(
        "fin",
        "Place the " +
          (r.fixA.points - (d.fin.moveA || []).length) +
          " attribute point" +
          (r.fixA.points - (d.fin.moveA || []).length > 1 ? "s" : "") +
          " that came off for being over the limit."
      );
    if ((d.fin.moveD || []).length < r.fixD.points)
      need(
        "fin",
        "Place the " +
          (r.fixD.points - (d.fin.moveD || []).length) +
          " department point" +
          (r.fixD.points - (d.fin.moveD || []).length > 1 ? "s" : "") +
          " that came off for being over the limit."
      );
    if (new Set(d.fin.plusA || []).size < 2) need("fin", "Pick two attributes for +1.");
    if (new Set(d.fin.plusD || []).size < 2) need("fin", "Pick two departments for +1.");
    const overA = A.filter(a => at[a] > aMax),
      overD = D.filter(x => dp[x] > dMax);
    if (overA.length || (!untapped && A.filter(a => at[a] === aMax).length > 1))
      need("fin", "Attributes: no more than " + aMax + (untapped ? "" : ", and only one at " + aMax) + ".");
    if (overD.length || (!untapped && D.filter(x => dp[x] === dMax).length > 1))
      need("fin", "Departments: no more than " + dMax + (untapped ? "" : ", and only one at " + dMax) + ".");
    r.values.push(d.fin.value || "");
    if (d.fin.role === "expert") r.values.push(d.fin.roleValue || ""); // the Expert role's extra value (p. 138)
    if ((d.fin.talents || []).includes("Orb Experience")) r.values.push(d.fin.orbValue || ""); // Orb Experience's (p. 151)
    r.focuses.push(...(d.fin.focuses || []));
    // six focuses, plus any the species ability, a chosen talent or the role grants (p. 132)
    const tTexts = (d.fin.talents || []).map(n => (list(TALENTS).concat(list(sp && sp.talents), list(r.species2 && r.species2.talents)).find(t => t && t.name === n) || {}).text),
      role = list(LP.roles).find(x => x.id === d.fin.role);
    r.focusNeed = F.focuses + extraFocuses([sp && sp.ability && sp.ability.text, role && role.benefit].concat(tTexts)) + ((d.fin.talents || []).includes("Multi-Discipline") ? ROLE_FOCUSES[(list(LP.roles).find(x => x.id === (d.fin.tch || {}).multidiscipline) || {}).name || (d.fin.tch || {}).multidiscipline] || 0 : 0);
    const nf = r.focuses.filter(Boolean).length;
    if (nf < r.focusNeed) need("tal", "You have " + nf + " focuses; this character finishes with " + r.focusNeed + ".");
    r.talentNeed = F.talents - r.talentsAuto.length;
    if ((d.fin.talents || []).length !== r.talentNeed)
      need("tal", "Choose " + r.talentNeed + " talents (" + (d.fin.talents || []).length + " chosen).");
    if (!String(d.fin.name || "").trim()) need("per", "Give your character a name.");
    r.totA = A.reduce((s, a) => s + at[a], 0);
    r.totD = D.reduce((s, x) => s + dp[x], 0);
    // maximum Stress: Fitness, or what the species ability and the chosen talents say (Vulcans: Control, p. 113)
    // and Borg implants (Cardiopulmonary Reinforcement, Species p. 77)
    const imp = list(sp && sp.implants).filter(i => list(d.species.implants).includes(i.name)).map(i => i.text),
      stx = [sp && sp.ability && sp.ability.text].concat(tTexts, imp);
    r.stress = stressMaxOf({attributes: at, departments: dp}, stx);
    r.stressFrom = stressAttr(stx);
    r.species = sp;
    r.career = c;
    r.untapped = untapped;
    return r;
  }
  return {A, D, F, spOf, spBonus, spAttrs, choiceOf, limits, envAttrOpts, derive};
}
