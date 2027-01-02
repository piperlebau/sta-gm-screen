import re
"""Phone checks: the player page with a GM page over the table server (some from the page file). Run after build.py;
must print PHONE OK. Run one part: python3 tools/phone_test.py incoming. Regrouped 2026-11-25 from the feature, batch2,
playtest and engine suites. Uses the server ports of the suites it came from (8821, 8831, 8841-8846, 8851)."""
import asyncio, base64, json, json as _json, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright
from testkit import patk_go, ROOT, until, check, fails, finish, shut, fresh, add_pc, gm_and_player, Server, PC, NPC, launch, settle, close_all
NPC1 = """(n) => { const e = Object.values(byId).find(x => x.npc && x.title === n); const c = fromNpc(e.npc, n); c.id = 'npc1'; state.chars.push(c); save(); renderRoster(); renderScene(); }"""

async def tap_in(gm, sel):
    """Tap a button on an Incoming card. With two or more waiting, cards fold to their main button: open the card first."""
    b = '#inList ' + sel
    if not await gm.is_visible(b): await gm.click('#inList .inItem:has(' + sel + ') .inTog')
    await gm.click(b)

async def phone_roll_done(ph):
    if await ph.evaluate("document.querySelector('#dlg').open"): await shut(ph)

async def table(b):
    """Stations, ship view, roll log, calls, hits, notices, pools, hidden NPCs, phone attacks, characters, campaign, starships."""
    # tasks 5 and 6: player station picker and player ship view
    with Server(8821 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await pl.evaluate("document.body.classList.remove('rv')")
        names = lambda: pl.locator("#cols .thead, #cols .row").all_inner_texts()
        allrows = " ".join(await names()); check("My turn shows every station by default", "Helm actions" in allrows and "Tactical actions" in allrows)
        await pl.locator("#cols [data-id]").first.click(); await pl.wait_for_timeout(200)
        check("a rule on the phone opens with its book and page", await pl.evaluate("document.querySelector('#detail').classList.contains('open')") and "Core Rulebook, page" in await pl.inner_text("#dfoot"), errs[:2])
        await pl.click("#dclose"); check("phones have no Campaign button (the settings are the GM's)", await pl.locator("#campBtn").count() == 0)
        check("an unnamed scene has the same name on the phone as on the GM screen", (await pl.inner_text("#pScene")).startswith("Scene 1.") and (await gm.get_attribute("#sceneName", "placeholder")).startswith("Scene 1"), await pl.inner_text("#pScene"))
        await pl.evaluate("document.body.classList.add('rv')"); check("station picker is folded away by default", not await pl.is_visible("#pStation")); await pl.click(".pStation summary"); await pl.select_option("#pStation", "helm-actions"); await pl.evaluate("document.body.classList.remove('rv')"); await pl.wait_for_timeout(200)
        rows = " ".join(await names()); check("station picker keeps helm, everyone's actions, and ship Momentum", "Helm actions" in rows and "Actions open to every station" in rows and "Momentum spends in starship combat" in rows)
        check("station picker hides other stations", "Tactical actions" not in rows and "Command actions" not in rows and "Minor actions" in rows)
        check("phone shows the readable sheet: six attributes beside six departments", await pl.locator("#me .pAD > div").count() == 12)
        await pl.reload(); await pl.wait_for_timeout(1200); check("station choice is remembered", await pl.input_value("#pStation") == "helm-actions" and "Tactical actions" not in " ".join(await names()))
        me = await pl.inner_text("#me"); check("player sees the players' ship", "USS Calloway" in me and "Shields 16 of 16" in me and "Reserve Power: available" in me, me[-300:])
        await gm.locator('#roster .card:has-text("USS Calloway") [data-c="dmg"]').click(); await gm.fill("#sdDmg", "12"); await gm.select_option("#sdSys", "engines"); await gm.click('[data-d="apply"]'); await gm.click("#dlgCancel"); await settle(1000)
        me = await pl.inner_text("#me"); check("ship damage reaches the player live", "Shields 8 of 16" in me, me[-300:])
        # task 7: roll log
        await gm.locator('#roster .card:has-text("T") [data-c="roll"]').first.click(); await gm.click('[data-pickfor="rAttr"] [data-pk="control"]'); await gm.click('[data-pickfor="rDept"] [data-pk="command"]'); await gm.select_option("#rMode", "manual"); await gm.fill("#rDiff", "1"); await gm.fill("#rDice", "3 19"); await gm.click("#rGo"); await gm.click("#dlgCancel")
        log = await gm.inner_text("#logRow"); check("GM roll is logged in the scene strip", "rolled 3, 19" in log and "success" in log, log)
        await pl.click('#rollBtn'); check("player roll waits for attribute and department", await pl.is_disabled("#rGo")); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]'); await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "20 20"); await pl.click("#rGo"); await shut(pl); await settle(900)
        log = await gm.inner_text("#logRow"); check("player roll is logged on the GM screen", "rolled 20, 20" in log, log)
        check("log is not shared with players by default", await pl.locator("#pLog").count() == 0)
        await gm.click("#logAll"); await gm.check("#logShare"); await gm.click("#dclose"); await settle(900)
        plog = await pl.inner_text("#pLog"); check("shared log reaches players", "rolled 20, 20" in plog, plog)
        await pl.screenshot(path="/tmp/feature_player.png", full_page=True)
        check("no page errors (player ship and stations)", not errs, errs[:2])
        # call for a roll, player chooses on hits, notices, pool spending
        if await pl.evaluate("document.querySelector('#dlg').open"): await shut(pl)
        await gm.locator('#roster .card[data-id="pc1"] [data-c="call"]').click(); await gm.click('[data-qr="0"]')
        check("quick pick fills attribute and department", await gm.input_value("#cAttr") == "control" and await gm.input_value("#cDept") == "engineering")
        await gm.fill("#cWhat", "Scan for life signs"); await gm.select_option("#cAttr", "reason"); await gm.select_option("#cDept", "science"); await gm.fill("#cDiff", "2")
        await gm.click('[data-call="send"]'); await settle(900)
        check("called roll opens on the player's phone, filled in", await pl.inner_text("#dlgTitle") == "The GM asks for a roll" and await pl.input_value("#rAttr") == "reason" and await pl.input_value("#rDept") == "science" and await pl.input_value("#rDiff") == "2")
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "3 4"); await pl.click("#rGo"); await settle(900)
        check("player result shows first, setup folds away", await pl.is_hidden("#rForm") and "against Difficulty 2" in await pl.inner_text("#rResult"))
        check("called roll result reaches the GM log", "Reason + Science" in await gm.inner_text("#logRow"), await gm.inner_text("#logRow"))
        check("phone confirms the result was sent", "Sent to the GM" in await pl.inner_text("#rSent"), await pl.inner_text("#rSent"))
        await shut(pl)
        st = await gm.evaluate("state.chars.find(c => c.id === 'pc1').stress")
        await gm.locator('#roster .card[data-id="pc1"] [data-c="hit"]').click(); await gm.fill("#hSev", "3"); await gm.click('[data-h="ask"]'); await settle(900)
        check("hit choice appears on the player's phone", await pl.inner_text("#dlgTitle") == "You're hit" and await pl.locator('[data-hit="avoid"]').count() == 1)
        await pl.click('[data-hit="avoid"]'); await settle(1000)
        check("player's choice is applied on the GM screen", await gm.evaluate("state.chars.find(c => c.id === 'pc1').stress") == st + 3 and not await gm.evaluate("document.querySelector('#dlg').open"))
        check("player is told what happened", "marked Stress" in (await pl.inner_text("#pNoteBar") if await pl.locator("#pNoteBar").count() else ""))
        await gm.evaluate("state.momentum = 3; save(); pools();"); await gm.click("#mInfo"); await gm.locator('[data-sp="2"]:not([disabled])').first.click()
        check("tap a pool to spend, logged", await gm.evaluate("state.momentum") == 1 and "Spent 2 Momentum" in await gm.inner_text("#logRow")); await gm.click("#dlgCancel")
        await pl.click("#tInfo"); check("players can read what a pool means", "GM's pool" in await pl.inner_text("#dlgBody")); await shut(pl)
        check("no page errors (calls and hits)", not errs, errs[:2])
        await gm.evaluate("sceneMenu(true)"); await gm.fill("#dirIn", "Protect the colonists"); await gm.press("#dirIn", "Enter"); await settle(900)
        check("players see the Directives", "Protect the colonists" in await pl.inner_text("#me"))
        await gm.evaluate("state.momentum = 0; save(); pools();"); await settle(800)
        await pl.click("#mInfo"); check("phone Momentum dialog at 0 has nothing to spend", await pl.locator("[data-psp]").count() > 0 and await pl.locator("[data-psp]:not([disabled])").count() == 0)
        await gm.evaluate("state.momentum = 3; save(); pools();"); await settle(900)
        check("an open Momentum dialog on the phone follows the pool", "The pool has 3" in await pl.inner_text("#pspHave") and await pl.locator('[data-psp="2"]:not([disabled])').count() > 0, await pl.inner_text("#pspHave"))
        await pl.locator('[data-psp="2"]:not([disabled])').first.click(); await settle(900)
        if await gm.locator('[data-inopen="__justin"][aria-expanded="false"]').count(): await gm.click('[data-inopen="__justin"]'); await settle(200)  # crowded: Just in folds to a count
        check("player spend takes Momentum and shows on the GM screen", await gm.evaluate("state.momentum") == 1 and await gm.is_visible('#inList [data-spu="undo"]'))
        check("the open dialog shows the new total after the spend", "The pool has 1" in await pl.inner_text("#pspHave") and await pl.locator('[data-psp="2"]:not([disabled])').count() == 0); await shut(pl)
        await gm.click('[data-spu="undo"]'); await settle(900)
        check("GM can undo a player's spend, player is told", await gm.evaluate("state.momentum") == 3 and "undid" in await pl.inner_text("#pNoteBar"))
        # hidden NPCs and NPC ships: new ones start hidden; phones get nothing about them until the GM reveals them
        await gm.evaluate("() => { const sc = state.chars.find(c => c.id === 'pc1').sceneId, E = Object.values(byId).filter(e => e && e.ship); const k = fromNpc(byId['npc-klingon-warrior'].npc, 'Ambusher Kroll'); k.id = 'amb'; k.sceneId = sc; state.chars.push(k); const s = fromShip(E[0].ship, 'Cloaked Raider', 'gm'); s.id = 'clk'; s.sceneId = sc; state.chars.push(s); addLog('Ambusher Kroll rolled 3, 4 to stay out of sight.', sc); save(); renderRoster(); renderScene(); }"); await settle(900)
        check("new NPCs and NPC ships start hidden", await gm.evaluate("state.chars.filter(c => c.id === 'amb' || c.id === 'clk').every(c => c.hidden)"))
        card = await gm.inner_text('#roster .card[data-id="amb"]'); ship = await gm.inner_text('#roster .card[data-id="clk"]')
        check("the GM sees them marked hidden, with Reveal", "Hidden from players" in card and "Reveal to players" in card and "Hidden from players" in ship and "Reveal to players" in ship, card[:200])
        check("hidden ones are marked in the GM's In this scene rows", "hidden" in await gm.evaluate("$('#roster .who[data-row=amb]').textContent"))
        check("an older save's NPC without the flag stays visible", await gm.evaluate("normalize({v: 1, scenes: [{id: 'q'}], chars: [{id: 'o', kind: 'minor', sceneId: 'q'}, {id: 'p', kind: 'pc', hidden: true, sceneId: 'q'}]}).chars.map(c => c.hidden).join()") == "false,false")
        page = await pl.content(); check("phones get no hidden names: turns, log, anything", "Ambusher" not in page and "Cloaked Raider" not in page and "Ambusher" not in await pl.evaluate("JSON.stringify(pub)"))
        await pl.click('[data-pa="attack"]'); check("a hidden NPC is not an attack target on the phone", "Ambusher" not in await pl.inner_text("#dlgBody")); await shut(pl)
        await gm.evaluate("() => { const p = state.chars.find(c => c.id === 'pc1'); hitDlg(p); hitReq.from = 'Ambusher Kroll hit you with a Disruptor'; $('#hSev').value = 1; $('#dlgBody').oninput(); }"); await gm.click('[data-h="ask"]'); await settle(900)
        hit = await pl.inner_text("#dlgBody"); check("a hit from a hidden NPC reaches the phone without its name", "Someone unseen hit you with a Disruptor" in hit and "Ambusher" not in hit, hit[:200])
        await pl.click('[data-hit="avoid"]'); await settle(900)
        check("the hit's notice has no hidden name either", "Someone unseen hit you" in await pl.inner_text("#pNoteBar") and "Ambusher" not in await pl.content())
        await gm.click('#roster .card[data-id="amb"] [data-c="veil"]'); await settle(900)
        check("Reveal shows the NPC on phones, the ship stays hidden", await gm.evaluate("!state.chars.find(c => c.id === 'amb').hidden") and "Ambusher Kroll" in await pl.inner_text("#pTurns") and "Cloaked Raider" not in await pl.content())
        check("after Reveal the GM card offers Hide", "Hide from players" in await gm.inner_text('#roster .card[data-id="amb"]') and "hidden" not in await gm.evaluate("$('#roster .who[data-row=amb]').textContent"))
        await gm.click('#roster .card[data-id="amb"] [data-c="veil"]'); await settle(900)
        check("Hide takes it off the phones again", await gm.evaluate("state.chars.find(c => c.id === 'amb').hidden") and "Ambusher" not in await pl.content())
        await gm.evaluate("state.chars = state.chars.filter(c => !['amb', 'clk'].includes(c.id)); save(); renderRoster(); renderScene();")
        await gm.evaluate("() => { const sc = state.chars.find(c => c.id === 'pc1').sceneId; [1, 2].forEach(i => { const k = fromNpc(byId['npc-klingon-warrior'].npc, 'Pack Warrior ' + i); k.id = 'pk' + i; k.sceneId = sc; state.chars.push(k); }); save(); renderRoster(); }")
        await gm.click('#roster .card.grp:has-text("Pack Warrior") [data-c="veil"]'); await settle(900)
        check("one Reveal on a Minor NPC group reveals every member", await gm.evaluate("state.chars.filter(c => /^pk/.test(c.id)).every(c => !c.hidden)") and "Pack Warrior × 2" in await pl.inner_text("#pTurns"))
        await gm.evaluate("state.chars = state.chars.filter(c => !['pk1', 'pk2'].includes(c.id)); save(); renderRoster(); renderScene();")
        check("no page errors (hidden NPCs)", not errs, errs[:2])
        # phone attacks, Determination re-rolls, remembered calls, ship assist, ship notices, reinforcements, weapons on sheets
        await gm.evaluate("() => { const T = fromNpc(byId['npc-talarian-hook-spider'].npc, 'Spider X'); T.sceneId = state.chars.find(c => c.id === 'pc1').sceneId; T.id = 'spx'; state.chars.push(T); const p = state.chars.find(c => c.id === 'pc1'); p.det = 2; p.values = ['Logic first']; p.attributes.control = 10; p.departments.security = 3; save(); renderRoster(); renderScene(); }")
        await gm.click('#roster .card[data-id="spx"] [data-c="veil"]'); await settle(900)
        if await pl.evaluate("document.querySelector('#dlg').open"): await shut(pl)
        await pl.click('[data-pa="attack"]'); await pl.select_option("#pT", "spx")
        idx = await pl.evaluate("[...document.querySelectorAll('#pW option')].findIndex(o => /phaser type-2/i.test(o.textContent))"); await pl.select_option("#pW", index=max(idx, 0))
        await patk_go(pl); check("phone attack opens a filled-in roll", await pl.input_value("#rAttr") == "control" and await pl.input_value("#rDept") == "security" and await pl.input_value("#rDiff") == "2")
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 2"); await pl.click("#rGo"); await settle(300)
        check("a hit on the phone offers to send it", await pl.locator('[data-r="hit"]').count() == 1)
        await pl.click('[data-r="hit"]'); await settle(900)
        check("GM gets the hit to resolve", await gm.is_visible("#incoming") and "Spider X" in await gm.inner_text("#inList"))
        check("an attack from the phone marks that player's turn done", await gm.evaluate("state.chars.find(c => c.id === 'pc1').acted") and await gm.locator('#roster .turn.done[data-id="pc1"]').count() == 1)
        await gm.click('[data-ph="go"]'); check("Resolve opens the hit dialog filled in", await gm.inner_text("#dlgTitle") != "" and int(await gm.input_value("#hSev")) >= 1); await gm.click("#dlgCancel")
        await shut(pl)
        await pl.click('#rollBtn'); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="security"]'); await pl.fill("#rDiff", "2"); await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "18 19"); await pl.click("#rGo"); await settle(300)
        check("failure on the phone mentions success at a cost", "success at a cost" in await pl.inner_text("#rResult"))
        await pl.click('[data-r="det"]'); await pl.click('[data-pick="0"]'); await pl.click('[data-pick="1"]'); await pl.fill("#rReDice", "1 3"); await pl.click('[data-r="redo"]'); await settle(900)
        check("Determination re-roll changes the result on the phone", await pl.inner_text("#rResult .rWord") == "Success")
        check("Determination is spent and logged on the GM screen", await gm.evaluate("state.chars.find(c => c.id === 'pc1').det") == 1 and await gm.evaluate("state.log.some(x => /Moment of inspiration/.test(x.text))"), [await gm.evaluate("state.chars.find(c => c.id === 'pc1').det"), (await gm.inner_text("#logRow"))[:300]])
        await shut(pl)
        await gm.locator('#roster .card[data-id="pc1"] [data-c="call"]').click(); check("call remembers the last settings", await gm.input_value("#cAttr") == "reason" and await gm.input_value("#cWhat") == "Scan for life signs"); await gm.click("#dlgCancel")
        await gm.evaluate("() => { const e = Object.values(byId).find(x => x.ship); const sh = fromShip(e.ship, 'USS Test', 'crew'); sh.id = 'shx'; sh.sceneId = state.chars.find(c => c.id === 'pc1').sceneId; state.chars.push(sh); save(); renderRoster(); renderScene(); }")
        await gm.locator('#roster .card[data-id="pc1"] [data-c="call"]').click(); await gm.select_option("#cShip", "shx"); await gm.click('[data-call="send"]'); await settle(900)
        check("called roll can include the ship's assist", "USS Test assists" in await pl.inner_text("#dlgBody") and await pl.locator("#rADie").count() == 1)
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 2"); await pl.fill("#rADie", "1"); await pl.click("#rGo"); await settle(300)
        check("ship's die is counted", "USS Test" in await pl.inner_text("#rResult")); await shut(pl)
        # Reroute Power (p. 185) with a called roll: the phone is told, and the power goes with the roll
        await gm.evaluate("charById('shx').rerouted = ['sensors']; save()")
        await gm.locator('#roster .card[data-id="pc1"] [data-c="call"]').click(); await gm.select_option("#cShip", "shx"); await gm.select_option("#cSys", "sensors"); await gm.click('[data-call="send"]'); await settle(900)
        check("a call with rerouted power: the phone is told, and the power is used", "power is rerouted" in await pl.inner_text("#dlgBody") and await gm.evaluate("charById('shx').rerouted.length") == 0)
        await shut(pl)
        # Advanced Sensor Suites (p. 219): two ship dice when Sensors assist; with rerouted power only one is a 1
        await gm.evaluate("const s = charById('shx'); s.special = list(s.special).concat({name: 'Advanced Sensor Suites', text: ''}); s.rerouted = ['sensors']; save()")
        await gm.locator('#roster .card[data-id="pc1"] [data-c="call"]').click(); await gm.select_option("#cShip", "shx"); await gm.select_option("#cSys", "sensors"); await gm.click('[data-call="send"]'); await settle(900)
        body = await pl.inner_text("#dlgBody")
        check("Advanced Sensor Suites on a phone: two ship dice, one of them a 1", "two dice" in body and "one of them counts as a 1" in body and await pl.locator("#rADie3").count() == 1, body[:300])
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "5 15"); await pl.fill("#rADie3", "3"); await pl.click("#rGo"); await settle(300)
        check("Advanced Sensor Suites on a phone: both ship dice are shown", await pl.locator("#rResult .die").count() == 4, await pl.inner_text("#rResult"))
        await shut(pl)
        await gm.locator('#roster .card[data-id="shx"] [data-c="dmg"]').click(); await gm.fill("#sdDmg", "30"); await gm.click('[data-d="apply"]'); await gm.click("#dlgCancel"); await settle(900)
        check("crew are told when their ship is hit", "USS Test was hit" in await pl.inner_text("#pNoteBar"))
        await gm.evaluate("state.threat = 3; save(); pools();"); await gm.click("#tInfo"); await gm.locator('[data-sp][data-what*="einforce"]:not([disabled])').first.click(); await settle(300)
        check("spending Threat on reinforcements opens the NPC list", await gm.evaluate("location.hash") == "#npcs" and not await gm.evaluate("document.querySelector('#dlg').open"))
        await pl.click('[data-pa="edit"]'); await pl.click("#sWeap summary"); await pl.locator('[data-wpn="Phaser type-2"]').check(); await pl.click('[data-sheet="edit"]'); await settle(900)
        check("weapons chosen on the phone land on the sheet", await gm.evaluate("state.chars.find(c => c.id === 'pc1').attacks.map(a => a.name).join()") == "Phaser type-2")
        await settle(600); await pl.click('[data-pa="attack"]'); check("attack then lists only their own weapons", await pl.locator("#pW option").count() == 1); await shut(pl)
        await gm.evaluate("state.guide = true; save();"); await settle(900)
        await pl.click('#rollBtn'); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="security"]')
        check("phones follow real dice: the steps show, the player types the dice, and the roll still sends", await pl.is_visible("#rGuide") and await pl.is_visible("#rDice") and await pl.inner_text("#rGo") == "2 dice to go" and "Target number 13" in await pl.inner_text("#rGuide"))
        check("with real dice, Count my dice waits for the dice and says so", await pl.is_disabled("#rGo") and "Type the dice" in await pl.inner_text("#rCost"))
        await pl.fill("#rDice", "4 12"); await pl.dispatch_event("#rDice", "input")
        check("and is ready once they're typed", not await pl.is_disabled("#rGo")); await shut(pl)
        await gm.evaluate("state.guide = false; save();")
        # characters from the Lifepath builder
        ch = {"kind": "sta2e-character", "v": 1, "method": "lifepath", "name": "Lt. Sela Voss", "pronouns": "she/her", "species": "Vulcan", "attributes": {"control": 10, "daring": 8, "fitness": 9, "insight": 9, "presence": 8, "reason": 12}, "departments": {"command": 2, "conn": 2, "engineering": 3, "medicine": 2, "science": 5, "security": 2}, "stressMax": 9, "focuses": ["Astrophysics", "Xenobiology", "Computers", "Quantum Mechanics", "Linguistics", "Cultural Studies"], "values": ["Logic first", "The crew is my family", "Knowledge is shared", "No one left behind"], "traits": ["Vulcan", "Starfleet Officer"], "talents": ["Untapped Potential", "Bold (X)"], "untapped": "reason", "role": "Science Officer", "rank": "Lieutenant", "pastime": "Music", "notes": "Lifepath: Vulcan."}
        code = "STA2E:" + base64.urlsafe_b64encode(_json.dumps(ch).encode()).decode().rstrip("=")
        pl3 = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); pl3.set_default_timeout(8000); pl3.on("pageerror", lambda e: errs.append("PL3 " + str(e)))
        await pl3.goto("http://" + srv.ip + ":" + srv.port + "/"); await pl3.wait_for_timeout(1000)
        check("join page links to the builder", await pl3.locator('a[href="builder.html"]').count() == 1)
        r = await (await b.new_context()).request.get("http://" + srv.ip + ":" + srv.port + "/builder.html"); check("table server serves the builder", r.status == 200 and "Character Builder" in await r.text())
        await pl3.click("[data-load]"); await pl3.fill("#ldCode", "garbage"); await pl3.click('[data-ld="go"]')
        check("bad code is explained", "isn't a character" in await pl3.inner_text("#ldMsg"))
        await pl3.fill("#ldCode", code); await pl3.click('[data-ld="go"]'); await settle(900)
        check("loaded character waits for approval", "waiting for the GM" in await pl3.inner_text("#me") and await gm.is_visible('#inList [data-rq="ok"]'))
        await gm.click("#needBtn")
        await tap_in(gm, '[data-rq="look"]'); check("approval card shows talents and role", "Bold (X)" in await gm.inner_text("#dlgBody") and "Science Officer" in await gm.inner_text("#dlgBody"))
        check("approval card flags a character that breaks the rules", "over the limit" in await gm.inner_text("#dlgBody") and "2 talents, not 4" in await gm.inner_text("#dlgBody"), (await gm.inner_text("#dlgBody"))[:400])
        await gm.click('#dlgBody [data-rq="ok"]'); await settle(1200)
        sv = await gm.evaluate("(() => { const c = state.chars.find(c => c.name === 'Lt. Sela Voss'); return c && {sp: c.special.map(x => x.name), un: (c.special.find(x => x.name === 'Untapped Potential') || {}).text, role: c.role, rank: c.rank, sci: c.departments.science}; })()")
        check("approved builder character keeps ability, talents, role and rank", sv and sv["sp"][:1] != [] and "Bold (X)" in sv["sp"] and "Untapped Potential" in sv["sp"] and sv["role"] == "Science Officer" and sv["rank"] == "Lieutenant" and sv["sci"] == 5, sv)
        check("Untapped Potential remembers its attribute", sv and "Reason" in (sv["un"] or ""), sv)
        check("it arrives on the player's phone", "Lt. Sela Voss" in await pl3.inner_text("#me"))
        await pl3.click('[data-pa="edit"]'); await pl3.fill("#sNotes", "Plays the lute"); await pl3.click('[data-sheet="edit"]'); await settle(900)
        check("a player's own edit keeps the talents", await gm.evaluate("state.chars.find(c => c.name === 'Lt. Sela Voss').special.length") >= 3)
        await gm.click("#addChar"); await gm.select_option("#aKind", "file"); await gm.click("#dlgOk"); await gm.wait_for_timeout(200)
        await gm.fill("#icCode", "STA2E:nonsense"); await gm.click('[data-ic="go"]'); check("GM import explains a bad code", "isn't a character" in await gm.inner_text("#icMsg"))
        ch2 = dict(ch, name="Ens. Tarek"); await gm.fill("#icCode", "STA2E:" + base64.urlsafe_b64encode(_json.dumps(ch2).encode()).decode().rstrip("=")); await gm.click('[data-ic="go"]'); await settle(300)
        check("GM can add a builder character directly", await gm.evaluate("state.chars.some(c => c.name === 'Ens. Tarek' && c.special.length >= 3)"))
        ok = await gm.evaluate("checkCharacter({attributes: {control: 10, daring: 9, fitness: 9, insight: 9, presence: 9, reason: 10}, departments: {command: 2, conn: 2, engineering: 3, medicine: 2, science: 4, security: 3}, focuses: [1,2,3,4,5,6], talents: [1,2,3,4], values: [1,2,3]})")
        check("rules check passes a legal character and notes blank values", ok["ok"] and "3 of 4 values" in ok["text"], ok)
        check("GM import logs the rules check", await gm.evaluate("state.log.some(x => /Ens. Tarek joined the crew. Rules check/.test(x.text))"))
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        check("no page errors (1-4)", not errs, errs[:2])
        # players make and edit their own characters
        pl2 = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); pl2.set_default_timeout(8000); pl2.on("pageerror", lambda e: errs.append("PL2 " + str(e)))
        await pl2.goto("http://" + srv.ip + ":" + srv.port + "/"); await pl2.wait_for_timeout(1000)
        await pl2.evaluate("sheetForm(null)"); await pl2.fill("#sName", "Ensign Vel"); await pl2.fill("#sSpecies", "Vulcan"); await pl2.fill("#sa-reason", "12"); await pl2.fill("#sa-fitness", "99"); await pl2.fill("#sd-science", "4"); await pl2.fill("#sFoc", "Astrophysics, Botany"); await pl2.fill("#sVal", "Logic first\nNever leave a crewmate")
        await pl2.click('[data-sheet="new"]'); await settle(900)
        check("new character waits on the player's screen", "waiting for the GM" in await pl2.inner_text("#me"))
        check("GM sees a request, nothing added yet", await gm.is_visible('#inList [data-rq="ok"]') and await gm.evaluate("!state.chars.some(c => c.name === 'Ensign Vel')"))
        check("player input is clamped", await gm.evaluate("state.requests[0].sheet.attributes.fitness") == 13)
        await gm.click("#needBtn"); await tap_in(gm, '[data-rq="ok"]'); await settle(1200)
        me2 = await pl2.inner_text("#me"); check("approved character arrives on the player's device", "Ensign Vel" in me2 and "Astrophysics" in me2, me2[:200])
        check("approved character is in the GM roster", await gm.locator('#roster .card:has-text("Ensign Vel")').count() == 1 and not await gm.is_visible('#inList [data-rq="ok"]'))
        await pl2.click('[data-pa="edit"]'); await pl2.fill("#sName", "Lt. Vel"); await pl2.fill("#sd-science", "5"); await pl2.click('[data-sheet="edit"]'); await settle(900)
        check("player edit reaches the GM", await gm.evaluate("(state.chars.find(c => c.name === 'Lt. Vel') || {departments: {}}).departments.science") == 5)
        await pl2.click('[data-pa="switch"]'); await pl2.evaluate("sheetForm(null)"); await pl2.fill("#sName", "Reject Me"); await pl2.click('[data-sheet="new"]'); await settle(900)
        await gm.click("#needBtn"); await tap_in(gm, '[data-rq="no"]'); await settle(900)
        check("declined player is told and can try again", "did not add Reject Me" in await pl2.inner_text("#pConn") and await pl2.locator('a[href="builder.html"]').count() == 1 and await gm.evaluate("!state.chars.some(c => c.name === 'Reject Me')"))
        await pl2.screenshot(path="/tmp/feature_player2.png", full_page=True)
        # campaign settings: the builder at the table picks them up; arriving characters are checked against them
        await gm.click("#campBtn"); await gm.fill("#cpYear", "2370"); await gm.dispatch_event("#cpYear", "input"); await gm.select_option("#cpScope", "era"); await gm.click("#dlgOk"); await settle(900)
        api = await pl.evaluate("fetch('/api/campaign').then(r => r.json())")
        check("players can read the campaign settings, and nothing else", (api.get("campaign") or {}).get("year") == 2370 and set(api["campaign"].keys()) == {"v", "era", "year", "minAge", "species", "homeworlds", "vigilante", "history"} and api["campaign"]["era"] == "tng", api)
        bp = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); bp.set_default_timeout(8000); bp.on("pageerror", lambda e: errs.append("BLD " + str(e)))
        await bp.goto("http://" + srv.ip + ":" + srv.port + "/builder.html"); await bp.wait_for_timeout(1200)
        check("the builder at the table uses the GM's settings", await bp.evaluate("!!camp && camp.source === 'table' && camp.year === 2370") and "Set by your GM at the table" in await bp.inner_text("#main"))
        await gm.evaluate("playerNewPc({cid: 'camp1', sheet: {kind: 'sta2e-character', v: 1, name: 'Kel', species: 'Brikar', age: '30', history: [{name: 'Dominion War', start: 2373, end: 2375}], attributes: {}, departments: {}, focuses: [], talents: [], values: []}})")
        txt = await gm.evaluate("state.requests.find(r => r.cid === 'camp1').check.text")
        check("the GM sees a campaign check on arriving characters", "Brikar is not on your species list" in txt and "Dominion War has not happened by 2370" in txt, txt)
        await gm.evaluate("state.requests = state.requests.filter(r => r.cid !== 'camp1'); save(); renderReqs();")
        await gm.click("#campBtn"); await gm.click('[data-cp="clear"]'); await settle(900)
        await bp.reload(); await bp.wait_for_timeout(1200)
        check("clearing the settings clears them in the builder at the table", await bp.evaluate("camp === null") and (await pl.evaluate("fetch('/api/campaign').then(r => r.json())")).get("campaign") is None)
        # starship combat from the phone: tactical fires, helm takes Evasive Action
        await gm.evaluate("(() => { const e = byId['ship-galor-class-cruiser']; const g = fromShip(e.ship, 'Trager', 'gm'); g.id = 'trg'; g.hidden = false; g.sceneId = state.chars.find(c => c.id === 'pc1').sceneId; state.chars.push(g); const cal = state.chars.find(c => c.name === 'USS Calloway'); cal.sceneId = g.sceneId; state.momentum = 0; save(); renderRoster(); renderScene(); })()")
        await settle(400); await gm.evaluate("closeDetail()")
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.locator('#roster .card:has-text("USS Calloway") [data-c="fire"]').click(); await gm.select_option("#fT", "trg"); await gm.select_option("#fBy", "pc1"); await gm.wait_for_timeout(100)
        check("the Fire dialog can send the shot to the tactical officer's phone", await gm.is_visible("#fPhone") and "Send to T'Lir's phone" in await gm.inner_text("#fPhone"))
        await gm.click("#fPhone"); await settle(1200)
        check("the phone gets the shot, filled in", "Fire Phaser banks at Trager" in await pl.inner_text("#dlgBody") and "damage 5" in await pl.inner_text("#dlgBody"))
        check("the GM sees the phone shot is pending", "Waiting for T'Lir to fire" in await gm.inner_text('#roster .card:has-text("USS Calloway")'))
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 2"); await pl.fill("#rADie", "1"); await pl.click("#rGo"); await settle(1200)
        check("the phone offers the Momentum spends for the hit", "Hit." in await pl.inner_text("#rResult") and await pl.locator("#pxAdd").count() == 1 and await pl.locator('[data-r="bank"]').count() == 0)
        chip = gm.locator('#roster .card:has-text("USS Calloway") [data-c^="shot-"]')
        check("the GM sees the hit while the player chooses", await chip.count() == 1 and "T'Lir hit Trager: choosing spends" in await chip.inner_text())
        await pl.select_option("#pxAdd", "1"); await pl.wait_for_timeout(100)
        check("the phone previews the damage and the leftover", "Damage 6. 1 Momentum left over goes to the pool" in await pl.inner_text("#pxLeft"), await pl.inner_text("#pxLeft"))
        await pl.click('[data-r="shotsend"]'); await settle(1200)
        check("the phone confirms what it sent", "Sent to the GM: +1 damage (6 in all)" in await pl.inner_text("#rResult"))
        check("the hit waits on the GM's ship card, ready to apply", "T'Lir hit Trager: apply" in await chip.inner_text())
        sh0 = await gm.evaluate("state.chars.find(c => c.id === 'trg').shields"); await chip.click(); await gm.wait_for_timeout(200)
        check("the GM's hit box is filled in with the player's choice", "T'Lir chose: +1 damage" in await gm.inner_text("#dlgBody") and await gm.input_value("#xAdd") == "1")
        await gm.click('[data-r="shiphit"]'); await settle(300)
        check("the GM applies the phone hit with the player's Momentum", await gm.evaluate("state.chars.find(c => c.id === 'trg').shields") < sh0 and "Trager:" in await gm.inner_text("#dlgBody") and await gm.evaluate("state.momentum") == 1, (sh0, await gm.evaluate("state.chars.find(c => c.id === 'trg').shields"), await gm.evaluate("state.momentum")))
        await gm.click("#dlgCancel"); await gm.wait_for_timeout(200)
        check("the applied hit leaves the card", await gm.locator('#roster .card:has-text("USS Calloway") [data-c^="shot"]').count() == 0)
        await settle(1000)
        check("the phone hears that the GM applied the hit", "The GM applied your hit" in await pl.inner_text("#pNoteBar") and "The GM applied your hit" in await pl.inner_text("#rResult"))
        if await pl.evaluate("document.querySelector('#dlg').open"): await shut(pl)
        await gm.click('#roster .card[data-id="trg"] [data-c="fire"]'); await gm.wait_for_timeout(100); await gm.check("#fOpp"); await gm.wait_for_timeout(100)
        check("an opposed attack on the players' ship can ask the helm's phone", await gm.is_visible("#fOW") and await gm.is_visible('[data-f="oppcall"]'))
        await gm.select_option("#fOW", "pc1"); await gm.click('[data-f="oppcall"]'); await settle(1200)
        check("the phone gets the Evasive Action roll with no Difficulty to beat", "Evasive Action against Trager" in await pl.inner_text("#dlgBody") and "become the attacker's Difficulty" in await pl.inner_text("#dlgBody"))
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 1"); await pl.fill("#rADie", "1"); await pl.click("#rGo"); await settle(1200)
        check("the phone counts successes only", "6 successes: that is the attacker's Difficulty" in await pl.inner_text("#rResult") and await pl.locator('[data-r="bank"]').count() == 0, await pl.inner_text("#rResult"))
        check("the helm's successes fill in the GM's Fire dialog", await gm.input_value("#fOS") == "6" and "T'Lir rolled 6 successes" in await gm.inner_text("#fOR") and "Difficulty 6" in await gm.inner_text("#fSum"), (await gm.input_value("#fOS"), await gm.inner_text("#fOR")))
        await gm.click("#dlgCancel")
        await gm.evaluate("(() => { const c = state.chars.find(x => x.name === 'USS Calloway'); c.shields = c.shieldsMax; const r = shipHit(c, {dmg: 13, pierce: true}); shipNotify(c, r.out); save(); renderRoster(); })()"); await settle(1200)
        if await pl.evaluate("document.querySelector('#dlg').open"): await shut(pl)
        check("hit notes on the phone have tappable words", await pl.locator('#pNoteBar [data-term="shaken"]').count() == 1 and await pl.locator('#pNoteBar [data-term="piercing"]').count() == 1)
        await pl.click('#pNoteBar [data-term="shaken"]'); await pl.wait_for_timeout(100)
        tip = await pl.inner_text("#pNoteBar .termTip")
        check("tapping a word explains it, with the page", "Shaken." in tip and "the highest-ranking character aboard, picks or rolls one result" in tip and "Core pp. 308 to 309" in tip, tip)
        await pl.click('#pNoteBar [data-term="piercing"]'); await pl.wait_for_timeout(100)
        check("tapping another word swaps the explanation", "ignores the target's Resistance" in await pl.inner_text("#pNoteBar .termTip"))
        await pl.click('#pNoteBar [data-term="piercing"]'); await pl.wait_for_timeout(100)
        check("tapping it again hides it", await pl.is_hidden("#pNoteBar .termTip"))
        await settle(600)
        check("our ship shows the captain's pending choice, and it explains itself", await pl.locator('#me [data-term="shaken"]').count() == 1)
        await pl.click('#me [data-term="reserve"]'); await pl.wait_for_timeout(100)
        check("ship tags explain themselves too", "Spare power the ship starts each scene with" in await pl.inner_text("#me .termTip"))
        check("no page errors (player characters)", not errs, errs[:2])

async def roll(b):
    """Phone roll readout, New roll, remembered attacks; the GM's remembered attack never reaches the phone."""
    # phone: same readout and Roll again; the last attack is kept on the phone, and the GM's copy never reaches it
    with Server(8841 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"lastAtk": {"w": "x", "i": "Stun", "t": "npc1"}}); await gm.evaluate(NPC, ["Klingon Warrior", "npc1"]); await gm.evaluate(NPC, ["Klingon Veteran", "npc2"])
        await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await settle(500)
        check("phone: the GM's remembered attack isn't sent to the player", await ph.evaluate("pub.me && !('lastAtk' in pub.me)"))
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
        await ph.click('[data-nudge="1"][data-for="rDiff"]')
        check("phone: readout in the pinned bar", "Difficulty 2, complication on 20" in await ph.inner_text("#rRead") and await ph.evaluate("!!$('#rRead').closest('.rBar')"), await ph.inner_text("#rRead"))
        await ph.click("#rGo"); await ph.wait_for_timeout(200)
        check("phone: after the roll the result shows, the setup summary steps aside, New roll shows, and there is no Roll again", (await ph.inner_text("#rResult")).strip() != "" and not await ph.is_visible("#rRead") and not await ph.is_visible("#rAgain") and await ph.inner_text("#rNew") == "New roll")
        await ph.click("#rNew"); await ph.wait_for_timeout(100)
        check("phone: New roll starts a blank roll (no two-tap re-roll)", await ph.is_visible("#rGo") and await ph.is_visible("#rForm") and await ph.input_value("#rAttr") == "" and await ph.is_disabled("#rGo"))
        await shut(ph); await ph.wait_for_timeout(200)
        await ph.click('#me [data-pa="attack"]')
        wl = await ph.evaluate("[...$('#pW').options].findIndex(o => /melee/i.test(o.text))")
        await ph.select_option("#pW", str(wl)); await ph.select_option("#pT", "npc2")
        await patk_go(ph); await ph.wait_for_timeout(200); await shut(ph); await ph.wait_for_timeout(200)
        await ph.click('#me [data-pa="attack"]')
        check("phone: the next attack starts on the last weapon and target",
              await ph.input_value("#pW") == str(wl) and "last used" in await ph.evaluate("$('#pW').selectedOptions[0].text") and await ph.input_value("#pT") == "npc2")
        await shut(ph)
        check("no page errors (phone, D4)", not errs, errs[:2])

async def incoming(b):
    """The GM's Incoming tray fed by phone rolls: fade, Keep, complications."""
    # Incoming tray: phone rolls show briefly, complications stay until handled, the counter sits beside Roll
    with Server(8842 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC); await settle(600)
        check("the tray is out of the way while nothing is waiting", not await gm.is_visible("#incoming") and not await gm.is_visible("#needBtn"))
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await settle(500)
        async def phone_roll(dice):
            await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
            await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", dice); await ph.click("#rGo"); await settle(900)
        await gm.evaluate("window.STA_FADE_MS = 1500")  # a short fade instead of 6 s (the roll itself settles for 0.9 s)
        await phone_roll("3 5")
        check("a routine phone roll shows in the tray", await gm.is_visible("#incoming") and "T'Lir: a roll" in await gm.inner_text("#inList") and not await gm.is_visible("#needBtn"))
        await gm.wait_for_timeout(2200)
        check("a routine roll leaves the tray after its fade time (6 s; 1.5 s here) (it stays in the roll log)", "T'Lir: a roll" not in await gm.inner_text("#inList") and "T'Lir" in await gm.evaluate("state.log.map(x => x.text).join(' ')"))
        await shut(ph); await phone_roll("4 6")
        await tap_in(gm, '[data-ib="keep"]'); await gm.wait_for_timeout(2200)
        check("Keep holds a routine roll", "T'Lir: a roll" in await gm.inner_text("#inList"))
        await tap_in(gm, '[data-ib="gone"]')
        await shut(ph); await phone_roll("20 5")
        check("a complication needs the GM: counter beside Roll, item stays", await gm.is_visible("#needBtn") and await gm.inner_text("#needN") == "1" and "a complication" in await gm.inner_text("#inList"))
        await gm.wait_for_timeout(2200)
        check("it doesn't fade", "a complication" in await gm.inner_text("#inList"))
        await tap_in(gm, '[data-ib="trait"]'); await gm.fill("#ctName", "Jammed tricorder"); await gm.click('[data-ct="add"]')
        check("Add a trait puts it in the scene and settles the item", await gm.evaluate("cur().traits.some(t => t.name === 'Jammed tricorder')") and not await gm.is_visible("#needBtn"))
        await shut(ph); await phone_roll("19 20")
        t0 = await gm.evaluate("state.threat"); await ph.click('[data-r="comp"]'); await settle(900)
        check("the player trading it for Threat settles it", await gm.evaluate("state.threat") == t0 + 2 and not await gm.is_visible("#needBtn") and "complication" not in await gm.inner_text("#inList"),
              [await gm.evaluate("state.threat"), t0])
        await phone_roll_done(ph)
        await gm.evaluate("(() => { state.pendingHits = [{id: 'h1', by: \"T'Lir\", targetId: 'pc1', weapon: 'Phaser', sev: 3, deadly: false}]; save(); renderHits(); })()")
        check("a hit to resolve needs the GM", await gm.inner_text("#needN") == "1" and "Hit to resolve" in await gm.inner_text("#inList"))
        await gm.click("#needBtn"); focused = await gm.evaluate("document.activeElement && document.activeElement.dataset.ph")
        check("the counter takes you to the first item that needs you", focused == "go", focused)
        await tap_in(gm, '[data-ph="go"]')
        check("Resolve hit opens the hit dialog", await gm.evaluate("document.querySelector('#dlg').open") and await gm.input_value("#hSev") == "3"); await gm.click("#dlgCancel")
        check("closing that window keeps the hit to resolve", await gm.evaluate("state.pendingHits.length") == 1)
        check("no page errors (D1)", not errs, errs[:2])

async def phone(b):
    """Phone tabs, bottom bar, help, values and Directives."""
    with Server(8844 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"values": ["Logic first", "Never give up"], "det": 1}); await gm.evaluate("(() => { state.directives = ['Recover the logs']; save(); })()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await settle(500)
        check("phone: two tabs, My turn chosen", await ph.inner_text('[data-ptab][aria-selected="true"]') in ("MY TURN", "My turn") and not await ph.is_visible('#rail .nav[data-s="tasks"]'))
        bar = await ph.evaluate("(() => { const r = $('#top').getBoundingClientRect(); return [Math.round(r.bottom), innerHeight, Math.round(r.height)]; })()")
        check("phone: pools and Roll in one bar at the bottom; Ask is hidden while no rules model is set up", bar[0] == bar[1] and bar[2] < 90 and await ph.is_visible("#rollBtn") and not await ph.is_visible("#pAsk") and not await ph.is_visible("#q"), bar)
        check("phone: the help shows on a first visit", await ph.is_visible('[data-help="ok"]') and await ph.get_attribute("#pHelp", "aria-pressed") == "true")
        await ph.click('[data-help="ok"]'); await ph.reload(); await ph.wait_for_timeout(1200)
        check("phone: Got it hides it for good, and Help brings it back", not await ph.is_visible('[data-help="ok"]') and await ph.get_attribute("#pHelp", "aria-pressed") == "false")
        await ph.click("#pHelp"); check("phone: Help turns it on again", await ph.is_visible('[data-help="ok"]'))
        await ph.click('[data-ptab="rules"]')
        check("phone: Rules has the search and every section, On your turn first", await ph.is_visible("#q") and (await ph.inner_text('#rail .nav[data-s="turn"]')).lower() == "on your turn")
        await ph.click('[data-ptab="me"]')
        await ph.click('[data-useval="Logic first"]'); await ph.click('[data-vu="challenge"]'); await ph.click('.valGo [data-vu="challenge"]'); await settle(900)
        c = await gm.evaluate("state.chars.find(c => c.id === 'pc1')")
        check("challenge: 1 Determination and the value is crossed out (p. 263)", c["det"] == 2 and "Logic first" in c["challenged"], [c["det"], c.get("challenged")])
        check("the GM sees it in Incoming with Undo", "challenged a value" in await gm.inner_text("#inList") and await gm.is_visible('#inList [data-spu="undo"]'))
        check("phone: the challenged value can't be tapped", await ph.locator('[data-useval="Logic first"]').count() == 0 and "challenged" in await ph.inner_text("#me"))
        await tap_in(gm, '[data-spu="undo"]'); await settle(600)
        c = await gm.evaluate("state.chars.find(c => c.id === 'pc1')")
        check("Undo puts it back", c["det"] == 1 and "Logic first" not in (c.get("challenged") or []), [c["det"], c.get("challenged")])
        await settle(600); await ph.click('[data-useval="Directive: Recover the logs"]'); await ph.click('[data-vu="comply"]'); await ph.click('.valGo [data-vu="comply"]'); await settle(900)
        check("comply: 1 Determination, and the complication waits for the GM", await gm.evaluate("state.chars.find(c => c.id === 'pc1').det") == 2 and await gm.is_visible("#needBtn") and "complies" in await gm.inner_text("#inList"))
        await ph.click('[data-useval="Never give up"]'); await ph.click('[data-vu="st"]'); await ph.fill("#vuTalIn", "Bold: Command"); await ph.click('[data-vu="stgo"]'); await settle(900)
        check("spend: borrow a talent for the scene (Special Technique, p. 262)", await gm.evaluate("state.chars.find(c => c.id === 'pc1').det") == 1 and "Special technique: Bold: Command" in await gm.evaluate("state.log.map(x => x.text).join(' ')"))
        await settle(500)
        await ph.click('[data-useval="Never give up"]'); await ph.click('[data-vu="po"]')
        check("spend: set a die to 1 opens the roll with it ticked", await ph.evaluate("$('#rPO') && $('#rPO').checked"))
        check("no page errors (D3)", not errs, errs[:2])

async def engine(b):
    """Engine batch over the server: kept hits, ownership, open departments, Momentum warning, re-roll value, Perfect Opportunity."""
    with Server(8851 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"values": ["Logic above all", "Duty first"]}); await gm.evaluate(NPC, ["Klingon Warrior", "npc1"])
        await gm.evaluate(PC, {"id": "pc2", "name": "Okafor"}); await settle(600)
        ctx = await b.new_context(viewport={"width": 390, "height": 844}); ph = await ctx.new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await settle(500)
        # E3 a hit sent to the phone is kept on the server and comes back after a reload
        await gm.evaluate("(() => { hitReq.from = 'A Klingon disruptor'; askHit(state.chars.find(c => c.id === 'pc1'), {sev: 2, type: 'Stun', name: ''}); })()"); await settle(700)
        hid = await ph.evaluate("document.querySelector('#dlg').open && $('#dlgBody').dataset.hid")
        check("E3 the phone gets the hit", bool(hid) and await ph.is_visible('[data-hit="avoid"]'), hid)
        await ph.reload(); await ph.wait_for_timeout(1500)
        check("E3 after a reload the same hit is asked again", await ph.evaluate("document.querySelector('#dlg').open && $('#dlgBody').dataset.hid") == hid)
        await ph.click('[data-hit="avoid"]'); await settle(700)
        got = await gm.evaluate("[state.chars.find(c => c.id === 'pc1').stress, (state.asks || []).length]")
        check("E3 the answer applies and the kept ask is dropped", got == [2, 0], got)
        check("E4 the phone never sees who owns a character", await ph.evaluate("!!pub.me && !('ownerCid' in pub.me) && !('lastAtk' in pub.me)"))
        # E5 on the phone: an open department is named from inside the roll and reaches the GM
        await gm.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.departments.command = 0; c.open = {depts: [3]}; save(); })()"); await settle(700)
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="presence"]'); await ph.click('[data-pickfor="rDept"] [data-pk="command"]')
        check("E5 phone: an unset department blocks the roll", await ph.is_disabled("#rGo") and await ph.is_visible('[data-r="setdept"][data-n="3"]'))
        await ph.click('[data-r="setdept"][data-n="3"]'); await settle(700)
        check("E5 phone: setting it reaches the GM", await gm.evaluate("state.chars.find(c => c.id === 'pc1').departments.command") == 3 and not await ph.is_disabled("#rGo"))
        # E8 Momentum left unsaved: Close warns once, then closes
        await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "1 2"); await ph.click("#rGo"); await settle(300)
        await ph.click("#dlgCancel")
        check("E8 closing with Momentum unsaved warns first", await ph.evaluate("document.querySelector('#dlg').open") and "isn't saved yet" in await ph.inner_text("#pWarn"))
        # E8 the re-roll value stays chosen while dice are picked
        await ph.click('[data-r="det"]'); await ph.select_option("#rVal", "Duty first"); await ph.click('[data-pick="0"]'); await ph.wait_for_timeout(100)
        check("E8 picking a die keeps the chosen value", await ph.input_value("#rVal") == "Duty first")
        await shut(ph); await ph.wait_for_timeout(200)
        # E8 Perfect Opportunity chosen from a value carries into the next roll, an attack here, and is logged
        await ph.evaluate("document.querySelector('[data-useval=\"Duty first\"]').click()"); await ph.click('[data-vu="po"]'); await ph.wait_for_timeout(200)
        check("E8 Set a die to 1 opens a roll with it ticked", await ph.is_checked("#rPO") and await ph.evaluate("poPending") == "Duty first")
        await shut(ph); await ph.click('#me [data-pa="attack"]'); await ph.select_option("#pT", "npc1"); await patk_go(ph); await ph.wait_for_timeout(200)
        chip = await ph.inner_text("#rChip")
        check("E8 it carries into the attack roll, shown as a line on the roll", await ph.is_checked("#rPO") and "Duty first" in chip and "set to 1" in chip, chip)
        await ph.click("#rGo"); await settle(900)
        log = await gm.evaluate("state.log.map(x => x.text).join(' | ')")
        check("E8 the GM's log names the value and the die set to 1", "spent 1 Determination on “Duty first”: one die is set to 1" in log, log[-300:])
        await shut(ph)
        # E4 a phone waiting for approval is told which character is its own when it reconnects
        cid = await ph.evaluate("localStorage.getItem('sta.cid')")
        await gm.evaluate("(cid) => { state.chars.find(c => c.id === 'pc2').ownerCid = cid; save(); }", cid); await settle(600)
        await ph.evaluate("localStorage.removeItem('sta.me'); localStorage.setItem('sta.pending', 'Okafor')"); await ph.reload(); await ph.wait_for_timeout(1800)
        check("E4 the waiting phone is given its approved character", await ph.evaluate("localStorage.getItem('sta.me')") == "pc2", await ph.evaluate("[localStorage.getItem('sta.me'), localStorage.getItem('sta.pending')]"))
        check("no page errors (engine, table)", not errs, errs[:2])


async def playtest(b):
    """Search on the phone, Quick character Stress, notices fade, Fatigued picker, Defeated, attack focus."""
    # F10: search ignores small words, ranks titles first, on the GM screen and the phone's start screen
    pg, errs = await fresh(b)
    await pg.fill("#q", "how do I attack"); await pg.wait_for_timeout(200)
    first = await pg.locator("#cols .row[data-id]").first.inner_text()
    check("GM: 'how do I attack' finds the personal attack first", first.startswith("Making an attack"), first[:60])
    pl, perrs = await fresh(b, 390, 844, "local/public/player.html")
    await pl.click('[data-ptab="rules"]'); await pl.fill("#q", "how do I attack"); await pl.press("#q", "Enter"); await settle(300)
    check("phone: a search result opens (no BOOKS error on the player page)", await pl.evaluate("document.querySelector('#detail').classList.contains('open')") and "Making an attack" in await pl.inner_text("#dtitle"))
    check("phone start screen: results show straight away", await pl.is_visible("#cols .row[data-id]") and (await pl.locator("#cols .row[data-id]").first.inner_text()).startswith("Making an attack"))
    # F4 and F9 on the phone: Quick character with an empty Stress maximum, a Vulcan gets Control
    await pl.evaluate("sheetForm(null)"); await pl.fill("#sSpecies", "Vulcan"); await pl.fill("#sa-control", "11"); await pl.fill("#sa-fitness", "9")
    check("phone Quick character: a Vulcan's Stress maximum is Control", await pl.evaluate("readSheet().stressMax") == 11)
    await pl.fill("#sSpecies", "Human"); check("phone Quick character: a Human's is Fitness", await pl.evaluate("readSheet().stressMax") == 9)
    await shut(pl)
    # F8: routine notices fade once they have been on screen a few seconds; one the player must act on stays
    await pl.evaluate("window.STA_FADE_MS = 300; noteBar('The GM recorded a Value challenge.')"); await pl.wait_for_timeout(900)
    check("a notice doesn't fade while the rules cover it", not await pl.evaluate("document.querySelector('#pNoteBar').hidden"))
    await pl.evaluate("closeDetail(); document.body.classList.add('rv')"); await pl.wait_for_timeout(900)
    check("a routine notice fades by itself", await pl.evaluate("document.querySelector('#pNoteBar').hidden"))
    await pl.evaluate("noteBar('Determination already paid: tap re-roll after your next roll.', true)"); await pl.wait_for_timeout(900)
    await pl.evaluate("delete window.STA_FADE_MS")
    check("a notice to act on stays", await pl.is_visible("#pNoteBar"))
    # phone: Fatigued picker, Defeated, attack focus and opposed default (through the table server)
    with Server(8831 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        gerrs = []; gm.on("pageerror", lambda e: gerrs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"stress": 9}); await gm.evaluate(NPC1, "Klingon Warrior")
        # new NPCs start hidden from players (batch 1 back-end): reveal it so the phone can target it
        await gm.evaluate("(() => { state.chars.forEach(c => { c.hidden = false; }); save(); renderRoster(); })()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: gerrs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await settle(500)
        await ph.click('#me [data-pa="shut"]'); await ph.click('[data-pickfor="pShut"] [data-pk="fitness"]'); await settle(700)
        check("phone: the player picks the shut-down attribute and the GM keeps it", await gm.evaluate("state.chars.find(c => c.id === 'pc1').shut") == "fitness")
        await shut(ph); await settle(300)
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="fitness"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
        check("phone: the shut-down attribute fails automatically", await ph.is_disabled("#rGo") and "fails automatically" in await ph.inner_text("#rCost"))
        await ph.click('[data-pickfor="rAttr"] [data-pk="control"]')
        check("phone: Fatigued adds 1 Difficulty", "Difficulty 2 includes +1" in await ph.inner_text("#rCost"), await ph.inner_text("#rCost")); await shut(ph)
        await gm.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.stress = 0; c.shut = ''; save(); renderRoster(); })()"); await settle(700)
        await ph.click('#me [data-pa="attack"]')
        await ph.select_option("#pW", label=await ph.evaluate("[...document.querySelectorAll('#pW option')].find(o => /^Phaser type-2/i.test(o.text)).text"))
        check("phone: a ranged attack isn't opposed by default", not await ph.is_checked("#pO"))
        await ph.select_option("#pW", label=await ph.evaluate("[...document.querySelectorAll('#pW option')].find(o => /melee/i.test(o.text)).text"))
        check("phone: a melee attack is opposed by default", await ph.is_checked("#pO"))
        check("phone: opposed waits for the defender's successes, nothing assumed", await ph.input_value("#pOS") == "" and await ph.is_disabled('[data-pa2="go"]') and "defends first" in await ph.inner_text("#pSum"))
        await ph.fill("#pOS", "2"); await ph.dispatch_event("#pOS", "input")
        check("phone: typed successes are the Difficulty", not await ph.is_disabled('[data-pa2="go"]') and "Difficulty 2" in await ph.inner_text("#pSum"))
        await ph.select_option("#pW", label=await ph.evaluate("[...document.querySelectorAll('#pW option')].find(o => /^Phaser type-2/i.test(o.text)).text"))
        await patk_go(ph); await ph.wait_for_timeout(200)
        check("phone: Hand Phasers is preselected for a phaser attack", await ph.input_value("#rFocusSel") == "Hand Phasers"); await shut(ph)
        await gm.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.defeated = true; c.injuries.push({name: 'Burn', type: 'Deadly', sev: 3}); save(); renderRoster(); })()"); await settle(700)
        me = await ph.inner_text("#me")
        check("phone: Defeated turns off Roll and Attack and says why; Dying shows", await ph.is_disabled('#rollBtn') and await ph.is_disabled('#me [data-pa="attack"]') and "Dying" in me and "end of the scene" in me, me[:300])
        check("no page errors (phone)", not gerrs and not perrs, (gerrs + perrs)[:2])

async def practice(b):
    """The GM's practice scene and its test characters never reach the phones."""
    with Server(8845 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        before = await pl.evaluate("pub && pub.scene && pub.scene.name")
        await gm.evaluate("startPractice('hit')"); await settle(900)
        v = await pl.evaluate("[pub.scene && pub.scene.name, pub.pcs.map(c => c.name).join()]")
        check("phones stay on the real scene during practice", v[0] == before, v)
        check("phones never list the test character", "Test character" not in v[1], v[1])
        await gm.evaluate("endPractice()"); await settle(600)
        check("no page errors (practice)", not errs, errs[:2])

async def talents(b):
    """Talent reminders on the phone: ticking one changes the numbers; a talent's re-roll needs no Determination and the GM sees it."""
    with Server(8846 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"special": [{"name": "Extra Effort", "text": "x"}, {"name": "Bold (Security)", "text": "x"}, {"name": "Acute Senses", "text": "x"}]})
        await gm.evaluate("state.momentum = 0; state.threat = 0; save()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await settle(500)
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
        tal = await ph.inner_text("#rTal")
        check("phone: the player's talents that fit are listed", "Extra Effort" in tal and "Acute Senses" in tal and "Bold" not in tal, tal)
        await ph.check('#rTal [data-tk="extraeffort"]')
        check("phone: ticking Extra Effort lowers the Difficulty", "Difficulty 0" in await ph.inner_text("#rRead"), await ph.inner_text("#rRead"))
        await ph.uncheck('#rTal [data-tk="extraeffort"]')
        await ph.click('[data-nudge="1"][data-for="rBuy"]')
        check("phone: buying a die by adding Threat brings in Bold", "Bold (Security)" in await ph.inner_text("#rTal"))
        await ph.click("#rGo"); await ph.wait_for_timeout(300); await settle(500)
        check("phone: the bought die added 1 Threat at the GM", await gm.evaluate("state.threat") == 1)
        await ph.click('#rResult [data-r="talre"]'); await ph.click('#rResult [data-pick="1"]'); await ph.click('#rResult [data-pick="0"]')
        check("phone: Bold re-rolls one die only", await ph.evaluate("roll.picked.length") == 1)
        await ph.click('#rResult [data-r="redo"]'); await settle(600)
        check("phone: no Determination spent, and the GM's log names the talent", await gm.evaluate("state.chars.find(c => c.id === 'pc1').det") == 1 and await gm.evaluate("state.log.some(l => /used Bold \\(Security\\) and re-rolled/.test(l.text))"))
        check("phone: the talent's re-roll is used up for this roll", await ph.locator('#rResult [data-r="talre"]', has_text='Bold').count() == 0 and await ph.locator('#rResult [data-r="talre"]', has_text='Acute').count() == 1)
        # another player character's talent (Collaboration): it reaches the phone by name and changes the numbers
        await gm.evaluate(PC, {"id": "pc2", "name": "Vrex", "departments": {"command": 2, "conn": 1, "engineering": 2, "medicine": 1, "science": 2, "security": 5}, "special": [{"name": "Collaboration (Security)"}]})
        await gm.evaluate("state.momentum = 2; save()"); await settle(800)
        await ph.evaluate("document.querySelector('#dlg').close()"); await ph.wait_for_function("!document.querySelector('#dlg').open"); await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
        tal = await ph.inner_text("#rTal")
        check("phone: another player character's talent that fits is listed", "Collaboration (Security) (Vrex)" in tal, tal)
        t0 = await ph.inner_text("#rTgt") if await ph.locator("#rTgt").count() else ""
        await ph.check('#rTal [data-tk="ally-pc2-collaboration"]')
        check("phone: ticking Collaboration uses their Security 5 (target 15) for 1 Momentum", await ph.evaluate("setup().target") == 15 and await ph.evaluate("setup().cost") == 1, await ph.evaluate("[setup().target, setup().cost].join()"))
        await ph.evaluate("document.querySelector('#dlg').close()")
        await gm.evaluate("const c = state.chars.find(c => c.id === 'pc1'); c.species = 'Android'; save()"); await settle(800)
        check("phone: an android sees their Protection against Stun", "Protection 1 against Stun" in await ph.evaluate("document.body.innerText"))
        # Mental Discipline and Superior Metabolism from the phone (Core p. 113; Species Sourcebook p. 102)
        await gm.evaluate("const c = state.chars.find(c => c.id === 'pc1'); c.species = 'Vulcan'; c.stress = 0; c.stressMax = 9; save()"); await settle(800)
        await ph.click('[data-pa="shrug:emotion"]'); await settle(800)
        check("phone: a Vulcan resists an emotion, and the GM screen takes 2 Stress", await gm.evaluate("state.chars.find(c => c.id === 'pc1').stress") == 2 and await gm.evaluate("state.log.some(l => /resisted an emotion/.test(l.text))"))
        await gm.evaluate("const c = state.chars.find(c => c.id === 'pc1'); c.species = 'Saurian'; save()"); await settle(800)
        await ph.click('[data-pa="shrug:toxin"]'); await ph.click('[data-pshrug="3"]'); await settle(800)
        check("phone: a Saurian shrugs off a potent toxin for the Stress picked (3)", await gm.evaluate("state.chars.find(c => c.id === 'pc1').stress") == 5, await gm.evaluate("state.chars.find(c => c.id === 'pc1').stress"))
        await ph.evaluate("document.querySelector('#dlg').close()")
        check("no page errors (phone talents)", not errs, errs[:2])

async def fight(b):
    """Batch 2 on the phone (Core pp. 169, 278, 286 to 289): positions shown, Reach and a second major action in the roller,
    Reputation in place of a department, a prone target's Difficulty, and Stress recovered with the roll's Momentum."""
    with Server(8847 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"rep": 5, "stress": 4, "stressMax": 9, "stance": {"reach": True}})
        await gm.evaluate(PC, {"id": "pc2", "name": "Vrex", "stress": 3})
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"])
        await gm.evaluate("const k = charById('kw'); k.stance = {prone: true}; state.momentum = 2; state.threat = 0; save()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await settle(500)
        check("phone: Within Reach of an enemy is shown with what it does", "Within Reach of an enemy: +1 Difficulty" in await ph.evaluate("document.body.innerText"))
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="reason"]'); await ph.click('[data-pickfor="rDept"] [data-pk="science"]')
        check("phone: Reach adds 1 to a task", await ph.evaluate("setup().diff") == 2 and "Within Reach of an enemy: +1" in await ph.inner_text("#rCost"))
        await ph.evaluate("$('#rRep').checked = true; rollInfo()"); await ph.click('[data-pickfor="rAttr"] [data-pk="presence"]')
        check("phone: Reputation 5 in place of the department", await ph.evaluate("setup().target") == 13 and await ph.evaluate("setup().dept") == 5)
        await ph.evaluate("$('#rRep').checked = false; $('#rXMaj').checked = true; rollInfo()")
        check("phone: a second major action is +1 and 2 Momentum", await ph.evaluate("[setup().diff, setup().cost].join()") == "3,2")
        await ph.evaluate("$('#rDiff').value = 0; rollInfo()")
        await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "1 1 2"); await ph.dispatch_event("#rDice", "input"); await ph.click("#rGo"); await settle(800)
        # Momentum only, never Threat (ruling R184)
        check("phone: the GM screen records the second major action, paid with Momentum", await gm.evaluate("charById('pc1').xMaj") == 1 and await gm.evaluate("state.threat") == 0, await gm.evaluate("[state.momentum, state.threat]"))
        check("phone: Recover Stress offered after a success", await ph.locator("#pRecW").count() == 1)
        await ph.select_option("#pRecW", "pc2"); await ph.click('#rResult [data-r="recover"]'); await settle(800)
        check("phone: Vrex recovers 1 Stress on the GM screen", await gm.evaluate("charById('pc2').stress") == 2 and await gm.evaluate("state.log.some(l => /Vrex recovers 1 Stress/.test(l.text))"))
        await ph.evaluate("document.querySelector('#dlg').close()")
        await ph.evaluate("atkDlg()")
        await ph.select_option("#pT", "kw")
        w = await ph.evaluate("[...$('#pW').options].findIndex(o => /phaser/i.test(o.textContent))")
        await ph.select_option("#pW", str(w)); await ph.dispatch_event("#pW", "input")
        await ph.evaluate("$('#pO').checked = false; $('#dlgBody').oninput({target: $('#pO')})")
        sm = await ph.inner_text("#pSum")
        check("phone: a prone target from far off is Difficulty 3, and Reach is named", "Difficulty 3" in sm and "prone" in sm and "Reach" in sm, sm)
        await ph.evaluate("document.querySelector('#dlg').close()")
        check("no page errors (phone fight)", not errs, errs[:2])

async def players5(b):
    """Batch 5 (Core p. 167): the call back from the phone, the GM's Undo as the veto; a hidden NPC's name veiled in the
    personal log; the crew's ship as a code for the player reference."""
    with Server(8848 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"values": ["Duty before all"], "det": 1,
            "plog": [{"id": "lg1", "title": "The Vash affair", "text": "Captain Vash lied to us.", "uses": [{"v": "Duty before all", "how": "+"}], "rewrote": []}]})
        await gm.evaluate(NPC, ["Klingon Warrior", "va"])
        await gm.evaluate("charById('va').name = 'Captain Vash'; charById('va').hidden = true; save()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await settle(500)
        lg = await ph.evaluate("JSON.stringify(pub.me.plog[0])")
        check("the personal log reaches the phone with the hidden name veiled", "Captain Vash" not in lg and "someone unseen" in lg.lower() and "The Vash affair" in lg, lg)
        await ph.click('[data-useval="Duty before all"]'); await settle(200)
        check("phone: Call back offered, naming the earlier adventure", await ph.locator("#vuCb option").count() == 1 and "Call back" in await ph.inner_text("#dlgBody"))
        await ph.click('[data-vu="cb"]'); await settle(800)
        got = await gm.evaluate("(() => { const c = charById('pc1'); return [c.det, !!c.cb, c.plog[0].called, !!(state.lastSpend && state.lastSpend.callback)].join(); })()")
        check("GM screen: +1 Determination, the entry ticked, Undo offered", got == "2,true,true,true", got)
        await gm.evaluate("spendAct('undo')"); await settle(600)
        got = await gm.evaluate("(() => { const c = charById('pc1'); return [c.det, !!c.cb, !!c.plog[0].called].join(); })()")
        check("the GM's veto: Determination back, the call back free again", got == "1,false,false", got)
        check("phone: the call back is offered again after the veto", await ph.evaluate("!pub.me.cb && callBackable(pub.me, 'Duty before all').length === 1"))
        # the crew's ship as a code, read by the player reference
        code = await gm.evaluate("""(() => { const sh = Object.values(byId).find(e => e.ship && e.title === 'Constitution-class').ship; const c = fromShip(sh, 'USS Ajax', 'crew');
          c.id = 'aj'; c.breaches = {weapons: 1}; c.notes = 'Constitution class, Multirole Explorer. Secret: the captain is a changeling.'; state.chars.push(c); save(); return shipCode(c); })()""")
        check("the ship code carries no GM notes", "changeling" not in await gm.evaluate("JSON.stringify(unpackCode('STA2E-SHIP:', %s))" % json.dumps(code)))
        rp = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); rp.set_default_timeout(8000)
        rp.on("pageerror", lambda e: errs.append("REF " + str(e)))
        await rp.goto("file://" + str(ROOT / "dist/reference.html")); await rp.wait_for_timeout(600)
        await rp.click('[data-ptab="me"]')
        await rp.fill("#refShipCode", "STA2E-SHIP:nonsense"); await rp.click('[data-ref="ship"]')
        check("reference: a bad ship code says so", "isn't a ship code" in await rp.inner_text("#me"))
        await rp.fill("#refShipCode", code); await rp.click('[data-ref="ship"]')
        t = await rp.inner_text("#me")
        check("reference: our ship with its class, systems, weapons and damage", all(x in t for x in ["USS Ajax", "Constitution class", "Systems", "Weapons", "Weapons breach"]), t[:400])
        await rp.reload(); await rp.wait_for_timeout(500)
        check("reference: the ship is remembered on this device", "USS Ajax" in await rp.evaluate("$('#me').textContent"))
        check("no page errors (players5)", not errs, errs[:2])
async def gear6(b):
    """Batch 6 on the phone (Core pp. 239 and 241): a two-handed weapon in one hand is 1 harder; a weapon with an Escalation
    cost adds its Threat the first time it is obtained, and the GM screen remembers it."""
    with Server(8849 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {})
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"])
        await gm.evaluate("state.momentum = 0; state.threat = 0; save()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await settle(500)
        await ph.evaluate("atkDlg()"); await ph.select_option("#pT", "kw")
        w = await ph.evaluate("[...$('#pW').options].findIndex(o => /phaser rifle/i.test(o.textContent))")
        await ph.select_option("#pW", str(w)); await ph.dispatch_event("#pW", "input")
        check("phone: a rifle's Escalation 2 is ticked the first time", await ph.is_visible("#pEscW") and await ph.is_checked("#pEsc") and "Escalation 2" in await ph.inner_text("#pEscL"))
        await ph.evaluate("$('#pO').checked = false; $('#pOne').checked = true; $('#dlgBody').oninput({target: $('#pOne')})")
        check("phone: in one hand, Difficulty 2 + 1", "Difficulty 3" in await ph.inner_text("#pSum"), await ph.inner_text("#pSum"))
        await patk_go(ph); await settle(300)
        check("phone: the roll starts at Difficulty 3", await ph.evaluate("setup().diff") == 3)
        await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "15 16"); await ph.dispatch_event("#rDice", "input"); await ph.click("#rGo"); await settle(800)
        check("phone: the GM screen adds 2 Threat and remembers the rifle", await gm.evaluate("[state.threat, charById('pc1').drawn.join()].join()") == "2,Phaser rifle (type-3)")
        await ph.evaluate("document.querySelector('#dlg').close()"); await settle(500)
        await ph.evaluate("atkDlg()"); await ph.select_option("#pW", str(w)); await ph.dispatch_event("#pW", "input")
        check("phone: obtained already, no Escalation again", await ph.is_hidden("#pEscW"))
        await ph.evaluate("document.querySelector('#dlg').close()")
        await gm.evaluate("charById('kw').ally = true; save()"); await settle(800)
        await ph.evaluate("atkDlg()")
        check("phone: an ally NPC is not an attack target", not await ph.evaluate("($('#pT') ? [...$('#pT').options] : []).some(o => o.value === 'kw')"))
        await ph.evaluate("document.querySelector('#dlg').close()")
        check("no page errors (phone gear)", not errs, errs[:2])

async def opposed(b):
    """Opposed tasks on a phone (Core p. 256): the GM's Call for a roll with someone resisting; the phone names them, and a
    failure waits in Incoming as their Momentum. A hidden resister is veiled on the phone."""
    with Server(8853 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {})
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"])
        await gm.evaluate("state.momentum = 0; state.threat = 0; save()"); await settle(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await settle(500)
        async def call(succ):
            await gm.locator('#roster .card[data-id="pc1"] [data-c="call"]').click()
            await gm.select_option("#cAttr", "control"); await gm.select_option("#cDept", "security"); await gm.check("#rOpp")
            await gm.fill("#rOS", succ); await gm.dispatch_event("#rOS", "input")
        await call("3")
        check("call: the resister is offered, and their successes set the Difficulty", await gm.input_value("#rOW") == "kw" and await gm.input_value("#cDiff") == "3" and "Difficulty 3" in await gm.inner_text("#cPrev"), await gm.inner_text("#cPrev"))
        await gm.click('[data-call="send"]'); await settle(900)
        head = await ph.inner_text("#dlgBody")
        check("phone: the called roll names who resists", "Klingon Warrior is resisting" in head, head[:300])
        await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "19 19"); await ph.click("#rGo"); await settle(900)
        out = await ph.inner_text("#rResult")
        check("phone: a failure says the resister won, with their Momentum", "Klingon Warrior won the opposed task and gains 3 Momentum" in out, out[:300])
        await phone_roll_done(ph)
        check("GM: the resister's Momentum waits in Incoming", "Klingon Warrior won the opposed task" in await gm.inner_text("#inList"), await gm.inner_text("#inList"))
        await tap_in(gm, '[data-ow="ok"]'); await settle(300)
        check("GM: one tap adds it to Threat and clears the card", await gm.evaluate("state.threat === 3 && state.oppWins.length === 0"), await gm.evaluate("[state.threat, state.oppWins]"))
        # a hidden resister stays hidden on the phone (rule 2)
        await gm.evaluate("charById('kw').hidden = true; save()"); await settle(600)
        await call("1")
        await gm.click('[data-call="send"]'); await settle(900)
        head = await ph.inner_text("#dlgBody")
        check("phone: a hidden resister is veiled", "Klingon" not in head and "resisting" in head, head[:300])
        await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "1 2"); await ph.click("#rGo"); await settle(900)
        await phone_roll_done(ph)
        check("GM: a success leaves nothing waiting", await gm.evaluate("state.oppWins.length === 0"))
        check("no page errors (opposed on a phone)", not errs, errs[:2])

async def roll1210(b):
    """2026-12-10 phone roll (mockups F1 to F4): dice boxes, the answer first, spends and Done to the GM's log and pool,
    complications traded one at a time."""
    with Server(8861 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("state.momentum = 5; save(); pools()"); await settle(600)
        await pl.click('#rollBtn')
        check("the phone's roll is named for who rolls", await pl.inner_text("#dlgTitle") == "T'Lir rolls")
        await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]')
        await pl.select_option("#rMode", "manual")
        check("phone: one box per die, the button says how many to go", await pl.locator("#rBoxes input").count() == 2 and await pl.inner_text("#rGo") == "2 dice to go")
        await pl.click("#rBoxes input >> nth=0"); await pl.keyboard.type("4")
        check("phone: a box moves on by itself", await pl.evaluate("document.activeElement.getAttribute('aria-label')") == "Die 2" and await pl.inner_text("#rGo") == "1 die to go")
        await pl.keyboard.type("1"); await pl.click("#rGo"); await settle(600)
        check("phone: the answer first, each die explained", await pl.inner_text("#rResult .rWord") == "Success" and "a 1 counts twice" in await pl.inner_text("#rResult"))
        check("phone: each die's number sits in the middle of its square", await pl.evaluate("[...document.querySelectorAll('#rResult .rDie .die')].every(d => { const r = d.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(d); const t = g.getBoundingClientRect(); return Math.abs((t.top + t.bottom) / 2 - (r.top + r.bottom) / 2) <= 1.5 && Math.abs((t.left + t.right) / 2 - (r.left + r.right) / 2) <= 1.5; })"))
        check("phone: Done says the pool cap", await pl.inner_text("#rDone") == "Done: 1 to the pool, 1 lost")
        await pl.click('[data-r="sp"][data-k="info"][data-d="1"]')
        check("phone: a spend comes out before the pool", await pl.inner_text("#rDone") == "Done: 1 to the pool")
        await pl.click("#rDone"); await settle(900)
        check("phone: Done sends the spend to the log and the rest to the pool, and closes",
              await gm.evaluate("state.momentum") == 6 and await gm.evaluate("state.log.some(l => /spends the roll's Momentum: Obtain Information/.test(l.text))") and not await pl.evaluate("document.querySelector('#dlg').open"))
        await pl.click('#rollBtn'); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]')
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "20 20"); await pl.click("#rGo"); await settle(600)
        t0 = await gm.evaluate("state.threat"); await pl.click('[data-r="comp"] >> nth=0'); await settle(900)
        check("phone: each complication is traded on its own", await gm.evaluate("state.threat") == t0 + 2 and await pl.is_disabled('[data-r="comp"] >> nth=0') and not await pl.is_disabled('[data-r="comp"] >> nth=1'))
        check("no page errors (phone roll1210)", not errs, errs[:2])


async def strip1215(b):
    """2026-12-15 the Rules view on the phone (mockup K2): one topic at a time, the position bar above it; press, slide
    and let go to jump."""
    with Server(8863 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await pl.click('[data-ptab="rules"]'); await settle(400)
        await pl.click('#rail .nav[data-s="starships"]'); await settle(400)
        check("phone: one topic at a time, the bar says which", (await pl.inner_text("#colPos .colPosT")).lower().startswith("topic 1 of")
              and await pl.evaluate("$('#cols').getBoundingClientRect().bottom <= innerHeight"), await pl.inner_text("#colPos .colPosT"))
        x, y = await pl.evaluate("(() => { const r = document.querySelectorAll('#colPos [data-seg]')[4].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()")
        ev = lambda kind, yy: pl.dispatch_event('#colPos .colSeg', kind, {"pointerId": 7, "pointerType": "touch", "clientX": x, "clientY": yy, "button": 0, "isPrimary": True, "bubbles": True})
        await ev("pointerdown", y); await pl.wait_for_timeout(60)
        check("phone: a press shows the topic's name", "breaches and repairs" in (await pl.inner_text("#colPos .colTip")).lower())
        await ev("pointerup", y); await pl.wait_for_timeout(900)
        check("phone: let go and the strip slides there", (await pl.inner_text("#colPos .colPosT")).lower().startswith("topic 5 of"), await pl.inner_text("#colPos .colPosT"))
        check("phone: the picked section is the bright pill", await pl.evaluate("getComputedStyle(document.querySelector('#rail .nav[data-s=starships]')).backgroundColor") == "rgb(185, 165, 232)")
        check("phone: the strip doesn't snap", await pl.evaluate("getComputedStyle($('#cols')).scrollSnapType") in ("none", ""))
        await pl.evaluate("$('#rail').scrollLeft = 0"); await pl.click('#rail .nav[data-s="talents"]'); await settle(300)
        r = await pl.evaluate("[$('#rail').scrollLeft, $('#rail').scrollWidth - $('#rail').clientWidth, (() => { const b = $('#rail .nav[data-s=talents]').getBoundingClientRect(), r = $('#rail').getBoundingClientRect(); return b.right <= r.right + 1 && b.left >= r.left; })()]")
        check("phone: the section row slides to Talents and stops at its end", r[2] and r[1] > 0 and abs(r[0] - r[1]) <= 1, r)
        await pl.click('[data-ptab="me"]'); await settle(150); await pl.evaluate("$('#rail').scrollLeft = 0"); await pl.click('[data-ptab="rules"]'); await settle(300)
        check("phone: reopening Rules slides the row back to the picked section", abs(await pl.evaluate("$('#rail').scrollLeft") - r[1]) <= 1)
        check("no page errors (phone strip1215)", not errs, errs[:2])

async def calltraits1216(b):
    """2026-12-16 council review M4: Ask to roll has the scene's traits, as the GM's own roll does, so a roll comes out the
    same with or without a phone. The phone gets the Difficulty with the traits in it, and which traits."""
    with Server(8867 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("cur().traits.push({id: 't1', name: 'Darkness', potency: 2}); save(); renderScene()")
        await gm.evaluate("callRoll(charById('pc1'))"); await gm.wait_for_timeout(200)
        check("Ask to roll lists the scene's traits", await gm.locator("#cTraits select").count() == 1)
        await gm.select_option("#cAttr", "insight"); await gm.select_option("#cDept", "science"); await gm.fill("#cDiff", "1")
        await gm.select_option("#ct0", "1"); await gm.dispatch_event("#ct0", "input")
        check("the trait counts: Difficulty 1 + 2, and the preview says why", "Difficulty 3 (Darkness +2)" in await gm.inner_text("#cPrev"), await gm.inner_text("#cPrev"))
        await gm.click('[data-call="send"]'); await settle(900)
        body = await pl.inner_text("#dlgBody")
        check("the phone's roll is Difficulty 3 and names the trait", "Difficulty 3" in body and "Darkness +2" in body, body[:200])
        check("no page errors (phone calltraits1216)", not errs, errs[:2])

async def hidetal1217(b):
    """2026-12-17 council review M4: Ask to roll offers the GM the talents of NPCs here that make them hard to find
    (Guile and Cunning, The Shroud), as the roller does. The phone gets only the Difficulty, never the NPC's name;
    Guile and Cunning's 1 Threat leaves the pool (an NPC spends where a player adds, p. 347)."""
    with Server(8868 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate(NPC, ["Romulan Uhlan", "rom"]); await gm.evaluate(NPC, ["Jem'Hadar Warrior", "jh"])
        await gm.evaluate("state.threat = 4; save(); pools(); callRoll(charById('pc1'))"); await gm.wait_for_timeout(200)
        tal = await gm.inner_text("#cTal")
        check("Ask to roll lists both NPC talents", "Guile and Cunning" in tal and "The Shroud" in tal, tal[:200])
        await gm.select_option("#cAttr", "insight"); await gm.select_option("#cDept", "science"); await gm.fill("#cDiff", "1")
        await gm.check('#cTal [data-ctk^="hider-rom-"]'); await gm.check('#cTal [data-ctk^="hider-jh-"]')
        check("ticked: Difficulty 1 + 1 + 3", "Difficulty 5" in await gm.inner_text("#cPrev"), await gm.inner_text("#cPrev"))
        await gm.click('[data-call="send"]'); await settle(900)
        body = await pl.inner_text("#dlgBody")
        check("the phone's roll is Difficulty 5, with no NPC or talent named", "Difficulty 5" in body and not any(w in body for w in ["Romulan", "Jem'Hadar", "Guile", "Shroud"]), body[:200])
        check("Guile and Cunning's Threat left the pool", await gm.evaluate("state.threat") == 3)
        check("the log line is GM only", await gm.evaluate("state.log.some(x => x.gm && /Guile and Cunning/.test(x.text))") and "(Romulan Uhlan)" not in await pl.content())
        await gm.evaluate("closeDlg(); state.threat = 0; save(); callRoll(charById('pc1'))"); await gm.wait_for_timeout(200)
        await gm.select_option("#cAttr", "insight"); await gm.select_option("#cDept", "science")
        await gm.check('#cTal [data-ctk^="hider-rom-"]'); await gm.click('[data-call="send"]'); await gm.wait_for_timeout(200)
        check("no Threat: it won't send, and says why", "Not enough Threat" in await gm.inner_text("#cMsg"))
        check("no page errors (phone hidetal1217)", not errs, errs[:2])

async def cloak1217(b):
    """2026-12-17 the owner: players can't see a cloaked enemy ship (Core p. 220) unless one of their ships found it
    (Reveal, p. 304, or the GM's "They can target it") or has Anti-Cloak Sensors (p. 367). If they had seen it before it
    cloaked, what they saw stays (the cloak's own line too); later lines and the turn list don't show it."""
    with Server(8869 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("""() => { const sh = t => Object.values(byId).find(e => e.ship && e.title === t).ship;
          const add = (t, n, side, id, hid) => { const c = fromShip(sh(t), n, side); c.id = id; c.hidden = hid; state.chars.push(c); };
          add("B'rel-class Bird of Prey", 'Korvat', 'gm', 'bp', false); add('Constitution-class', 'USS Ajax', 'crew', 'aj', false);
          add("B'rel-class Bird of Prey", 'Vorn', 'gm', 'vn', true);
          state.shareLog = true; addLog('Korvat hails the Ajax.'); save(); }""")
        await settle(1200)
        check("seen: the phone has its name", "Korvat hails" in await pl.content())
        await gm.evaluate("shipActApply({kind: 'cloak', id: 'bp'}, 0, 0); cur().acting = 'bp'; save()"); await settle(300)
        await gm.evaluate("addLog('Korvat moves to flank the Ajax.'); save()"); await settle(1200)
        txt = await pl.content()
        check("seen before it cloaked: the old line and the cloak line stay", "Korvat hails" in txt and "Korvat cloaks" in txt)
        check("but nothing after it cloaked", "Korvat moves to flank" not in txt)
        check("and it's not in the turn list or shown acting", "Korvat" not in await pl.inner_text("#pTurns"))
        await gm.evaluate("cloakOn(charById('vn')); charById('vn').hidden = false; addLog('Vorn closes in.'); save()"); await settle(1200)
        check("never seen (it arrived cloaked): nothing naming it", "Vorn" not in await pl.content())
        await gm.evaluate("shipActApply({kind: 'reveal', id: 'aj'}, 0, 0)"); await settle(1200)
        found = await gm.evaluate("['bp', 'vn'].find(id => charById(id).foundBy.includes('aj'))")
        check("found by the players' ship with Reveal: seen again", ("Korvat moves to flank" if found == "bp" else "Vorn closes in") in await pl.content(), found)
        await gm.evaluate("charById('bp').foundBy = []; charById('vn').foundBy = []; charById('aj').special.push({name: 'Anti-Cloak Sensors', text: ''}); save()"); await settle(1200)
        check("a players' ship here with Anti-Cloak Sensors sees them", "Vorn closes in" in await pl.content() and "Korvat moves" in await pl.content())
        await gm.evaluate("charById('aj').special.pop(); cloakOff(charById('bp')); addLog('Korvat opens fire.'); save()"); await settle(1200)
        txt = await pl.content()
        check("decloaked: seen, but what it did while cloaked and unfound stays hidden", "Korvat opens fire" in txt and "Korvat moves to flank" not in txt)
        check("no page errors (phone cloak1217)", not errs, errs[:2])

async def gesture1217(b):
    """2026-12-17 council M6: Threat Gesture (p. 352) asks a target's phone to roll against the creature's successes; a
    tie or less knocks them prone when the result comes back."""
    with Server(8870 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate(NPC, ["Romulan Uhlan", "cr"]); await gm.evaluate("charById('cr').special.push({name: 'Threat Gesture', text: ''}); charById('cr').hidden = false; save(); renderRoster()")
        await gm.evaluate("gestureDlg(charById('cr'))"); await gm.wait_for_timeout(150)
        await gm.fill("#tgS", "1"); await gm.click('[data-tg="set"]'); await gm.wait_for_timeout(100)
        await gm.evaluate("$('#tgTA').value = 'control'; $('#tgTD').value = 'command'")
        await gm.click('[data-tg="ask"][data-tgc="pc1"]'); await settle(1200)
        check("the GM sees it's rolling on their phone", "Rolling on their phone" in await gm.inner_text("#dlgBody"))
        body = await pl.inner_text("#dlgBody")
        check("the phone's roll: Difficulty 2, against the creature", "Difficulty 2" in body and "Threat Gesture" in body, body[:200])
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "20 20"); await pl.click("#rGo"); await settle(1500)
        check("failed: knocked prone on the GM screen", await gm.evaluate("!!stanceOf(charById('pc1')).prone"))
        check("no page errors (phone gesture1217)", not errs, errs[:2])

async def social1217(b):
    """2026-12-17 row Q: a request on a player's phone. Asked by a Notable NPC, the player resists on their phone, loses,
    and picks comply or refuse there (Q4); "Is someone lying?" in a scene with an NPC (Q7), with the GM's 1 Threat a
    check; a secret lie is never shown on the phone."""
    with Server(8871 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate(NPC, ["Romulan Uhlan", "vr"])
        await gm.evaluate("() => { const v = charById('vr'); v.kind = 'notable'; v.hidden = false; v.name = 'Commander Vrel'; charById('pc1').stress = 6; state.threat = 5; save(); renderRoster(); }"); await settle(800)
        check("Q7: the phone offers Is someone lying? with an NPC in the scene", await pl.is_visible('[data-pa="lie"]'))
        # with nobody but the crew here, no button; with no cost set, a check is free (R09)
        await gm.evaluate("charById('vr').sceneId = 'elsewhere'; save()"); await settle(900); a = await pl.locator('[data-pa="lie"]').count()
        await gm.evaluate("charById('vr').sceneId = cur().id; save()"); await settle(900); await pl.click('[data-pa="lie"]'); await settle(900)
        r = [a, await gm.evaluate("[state.lieChecks.length, state.threat]")]; check("Q7: no button with only the crew here; a check costs nothing unless the GM says so (R09)", r == [0, [1, 5]], r)
        await gm.evaluate("state.lieChecks = []; save(); renderIncoming()"); await settle(400)
        # a secret lie first: nothing about it reaches the phone
        await gm.evaluate("socialDlg(charById('vr'), 'pc1')"); await gm.wait_for_timeout(150)
        await gm.click('[data-so="add"][data-sok="lie"]'); await gm.fill("#soTN", "The Ajax already surrendered"); await gm.dispatch_event("#soTN", "input")
        await gm.evaluate("$('#soTP').value = 'secret'; $('#soTP').dispatchEvent(new Event('input', {bubbles: true}))"); await gm.wait_for_timeout(100)
        await gm.check("#soLC"); await gm.wait_for_timeout(50)
        await gm.fill("#lN", "2"); await gm.click('[data-so="typed"][data-sop="l"]'); await gm.wait_for_timeout(100)
        await gm.click('[data-sot="save"]'); await settle(1000)
        check("the secret lie stays off the phone", "already surrendered" not in await pl.content())
        check("Q7: the phone says a check costs 1 Threat", "adds 1 Threat" in await pl.inner_text("#me"))
        await pl.click('[data-pa="lie"]'); await settle(1000)
        inc = await gm.inner_text("#inList")
        check("the GM sees the check, the lie and the number to beat; 1 Threat", "is someone lying" in inc.lower() and "needs 2" in inc and await gm.evaluate("state.threat") == 6, inc[:300])
        await gm.click('[data-lc^="seen"]'); await settle(300)
        check("seen through: the lie goes, the liar takes a complication", await gm.evaluate("!list(cur().social).some(t => t.k === 'lie')") and "takes a complication" in await gm.evaluate("state.log.map(x => x.text).join(' ')"))
        # the request: Vrel asks; T'Lir resists on the phone and loses
        await gm.fill("#soQ", "Hand over the access codes"); await gm.dispatch_event("#soQ", "input")
        await gm.click('[data-so="resist"]'); await gm.wait_for_timeout(100)
        await gm.fill("#aN", "3"); await gm.click('[data-so="typed"][data-sop="a"]'); await gm.wait_for_timeout(100)
        await gm.click('[data-so="phone"][data-sop="r"]'); await settle(1200)
        body = await pl.inner_text("#dlgBody")
        check("the phone's resist roll says the Difficulty and that a tie goes to them", "Difficulty: 3" in body and "tie goes to you" in body, body[:300] + " GM: " + (await gm.inner_text("#dlgBody"))[:400])
        await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]')
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "20 20"); await pl.click("#rGo"); await settle(1500)
        check("the GM panel moves on to the outcome", "failed to resist" in (await gm.inner_text("#dlgTitle")).lower(), await gm.inner_text("#dlgTitle"))
        await gm.click('[data-so="askpick"]'); await settle(1200)
        body = await pl.inner_text("#dlgBody")
        check("Q4: the phone shows comply and refuse with the Stress it costs", "comply" in body.lower() and "refuse" in body.lower() and "Stress 6 to 8" in body and "Fatigued" in body, body[:400])
        await pl.click('[data-socp="refuse"]'); await pl.wait_for_timeout(100)
        check("Q4: the main button names the cost", "refuse: 3 stress" in (await pl.inner_text('[data-socgo]')).lower(), await pl.inner_text('[data-socgo]'))
        await pl.click('[data-socgo]'); await settle(1500)
        check("the GM applies it: Stress full, a complication note", await gm.evaluate("charById('pc1').stress") == 8 and not await gm.evaluate("$('#dlg').open"))
        check("the ask is gone", await gm.evaluate("!(state.asks || []).some(x => x.kind === 'socpick')"))
        # Q8: T'Lir asks Vrel from the phone, with real dice
        await pl.click('[data-pa="req"]'); await pl.wait_for_timeout(150)
        await pl.evaluate("$('#pQT').value = 'vr'"); await pl.fill("#pQ", "Let us through to engineering")
        await pl.click('[data-preq="roll"]'); await pl.wait_for_timeout(200)
        body = await pl.inner_text("#dlgBody")
        check("Q8: the phone's roll says they roll first, no Difficulty 0", "roll first" in body and "Difficulty 0" not in body, body[:300])
        await pl.click('[data-pickfor="rAttr"] [data-pk="presence"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]')
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 1"); await pl.click("#rGo"); await settle(1500)
        body = await pl.inner_text("#dlgBody")
        check("the asker's phone roll banks no Momentum, and says what they must match", "to the pool" not in body.lower() and "what they must match" in body and "Fatigued: 1 success less" in await pl.inner_text("#rCost") if await pl.is_visible("#rCost") else "what they must match" in body, body[:300])
        inc = await gm.inner_text("#inList")
        check("Q8: the GM sees the request in Incoming", "makes a request of commander vrel" in inc.lower() and await gm.evaluate("state.socReqs[0].succ") == 3, await gm.evaluate("JSON.stringify(state.socReqs) + state.log.slice(-2).map(x => x.text).join(' | ')"))
        await gm.click('[data-srq="go"]'); await gm.wait_for_timeout(200)
        body = await gm.inner_text("#dlgBody")
        check("Q8: it opens at the first step with the roll folded in", "on their phone" in body.lower() and await gm.input_value("#soQ") == "Let us through to engineering", body[:300])
        await gm.click('[data-so="resist"]'); await gm.wait_for_timeout(100)
        await gm.fill("#rN", "1"); await gm.click('[data-so="typed"][data-sop="r"]'); await gm.wait_for_timeout(100)
        check("Q8: Vrel failed to resist", "failed to resist" in (await gm.inner_text("#dlgTitle")).lower())
        await gm.click("#dlgCancel"); await settle(300); check("closed without an answer, the request still waits (2027-01-01)", "makes a request" in (await gm.inner_text("#inList")).lower())
        await gm.click('[data-srq="go"]'); await gm.wait_for_timeout(200); await gm.click('[data-so="agree"]'); await settle(1200)
        check("answered: it leaves To handle, is logged once, and the player's phone says how it came out", await gm.evaluate("state.socReqs.length") == 0 and await gm.evaluate("state.log.filter(x => /makes a request.*Let us through/.test(x.text)).length") == 1 and "Vrel agrees" in await pl.evaluate("($('#pNoteBar') || {}).textContent || ''"), await pl.evaluate("($('#pNoteBar') || {}).textContent || ''"))
        check("no page errors (phone social1217)", not errs, errs[:2])

async def gear1218(b):
    """2026-12-18 gear (mockup R3): My gear on the phone, Ask for gear with its costs, the ask reaching the GM's Incoming,
    and the GM's answer coming back."""
    with Server(8872 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("charById('pc1').gear = {std: [], carried: [{id: 'torch'}], worn: ''}; save()"); await settle(1200)
        me = (await pl.inner_text("#me")).lower()
        check("R3: My gear: standard, carried 1 of 2, worn", "my gear" in me and "carried 1 of 2" in me and "plasma torch" in me and "communicator" in me, me[-400:])
        await pl.click('[data-pa="gear"]'); await pl.wait_for_timeout(150)
        await pl.evaluate("document.querySelectorAll('#dlgBody details.pGear').forEach(d => d.open = true)")
        await pl.check('[data-gk="g:medkit"]'); await pl.check('[data-gk="g:evsuit"]'); await pl.wait_for_timeout(80)
        cost = await pl.inner_text("#pGearCost")
        check("R3: the costs if time matters: Opportunity 3, and free with no hurry", "Opportunity 3" in cost and "free" in cost.lower(), cost)
        check("R3: the button counts what's asked for", (await pl.inner_text('[data-pgear="send"]')).lower() == "ask for 2 things")
        await pl.click('[data-pgear="send"]'); await settle(1500)
        check("R4: the GM sees the ask in Incoming", "asks for gear" in (await gm.inner_text("#inList")).lower() and await gm.evaluate("state.gearAsks[0].picks.length") == 2)
        await gm.click('[data-gq="go"]'); await gm.wait_for_timeout(200)
        await gm.select_option("#obTime", "calm"); await gm.wait_for_timeout(120); await gm.click("#dlgOk"); await settle(1500)
        me = (await pl.inner_text("#me")).lower()
        check("given: the phone's gear shows the medkit and the suit", "medkit" in me and "environment suit, protection 1" in me, me[-400:])
        check("no page errors (phone gear1218)", not errs, errs[:2])

async def gmlog1216(b):
    """2026-12-16 council review: a log line marked GM only never reaches the phones; the GM can hide any line, and show
    it again."""
    with Server(8866 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("state.shareLog = true; addLog('Open line for the table.'); addLog('Secret: the Klingon hides a dagger.', null, null, {gm: true}); save()"); await settle(1200)
        txt = await pl.content()
        check("phone: the open line shows, the GM-only line doesn't", "Open line for the table." in txt and "hides a dagger" not in txt)
        check("GM: the line is marked GM only", "gm only" in (await gm.inner_text("#logRow")).lower())
        await gm.click("#logAll"); await gm.click('[data-lgm]:near(:text("Open line for the table."))'); await settle(1200)
        check("GM: Hide from players keeps an open line off the phones too", "Open line for the table." not in await pl.content())
        check("no page errors (phone gmlog1216)", not errs, errs[:2])

async def defence1216(b):
    """2026-12-16 fresh review, Player Must fix 1: an opposed attack on a player character can ask their phone for the
    defence; its successes fill in the GM's attack."""
    with Server(8865 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"]); await settle(300)
        await gm.evaluate("attackDlg(charById('kw'))"); await gm.wait_for_timeout(100)
        await gm.evaluate("$('#kW').value = String(weaponsFor(charById('kw')).findIndex(w => isMelee(w))); attackInput({target: $('#kW')}); $('#kT').value = 'pc1'; attackInput({target: $('#kT')})")
        check("the GM can ask the defender's phone", await gm.is_visible("#kDefCall") and "t'lir's phone" in (await gm.inner_text("#kDefCall")).lower())
        await gm.click("#kDefCall"); await settle(1200)
        check("the phone gets the defence roll", "defend against klingon warrior" in (await pl.inner_text("#dlgBody")).lower())
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "20 20"); await pl.click("#rGo"); await settle(1200)
        check("its successes fill in the GM's attack, and Roll to hit goes", await gm.input_value("#kOS") == "0" and "on their phone" in await gm.inner_text("#kOR")
              and not await gm.is_disabled('[data-k="go"]'), (await gm.input_value("#kOS"), await gm.inner_text("#kOR")))
        check("no page errors (phone defence1216)", not errs, errs[:2])

async def turns1216(b):
    """2026-12-16 fresh review: Your turn only on the phone of the character the GM picked; the crew's side decides who
    goes; a hidden NPC acting is not named (DESIGN rule 10, Core p. 277)."""
    with Server(8864 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("""() => { const t = charById('pc1'), o = Object.assign(JSON.parse(JSON.stringify(t)), {id: 'pc2', name: 'Okafor'});
          state.chars.push(o); setView('scene'); save(); renderRoster(); renderScene(); }""")
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"])
        await gm.evaluate(NPC, ["Klingon Warrior", "kh"])
        await gm.evaluate("() => { const h = charById('kh'); h.name = 'Lurking Klingon'; h.hidden = true; h.src = 'other'; save(); renderRoster(); }"); await settle(500)
        word = lambda: pl.inner_text(".pTurn b")
        line = lambda: pl.inner_text(".pTurn small")
        check("phone: no one picked yet, Ready (not Your turn)", (await word()).lower() == "ready", await word())
        await gm.evaluate("focusOn('pc1')"); await settle(500)
        check("phone: the GM picks this character, Your turn", (await word()).lower() == "your turn", await word())
        await gm.evaluate("focusOn('pc2')"); await settle(500)
        check("phone: someone else picked, Waiting, and who is acting", (await word()).lower() == "waiting" and "okafor is acting" in (await line()).lower(), await line())
        await gm.click('#roster .turn[data-id="pc2"]'); await settle(500)
        check("phone: after a player's turn, the NPCs go next", (await word()).lower() == "waiting" and "npcs go next" in (await line()).lower(), await line())
        await gm.evaluate("focusOn('kh')"); await settle(500)
        check("phone: a hidden NPC acting is not named", "lurking" not in (await pl.content()).lower() and (await word()).lower() == "waiting")
        await gm.click('#roster .turn[data-id="kw"]'); await settle(500)
        fam = await pl.evaluate("[getComputedStyle(document.querySelector('.pStep .sm')).fontFamily, getComputedStyle(document.body).getPropertyValue('--k-font-body')]")
        check("phone: the steppers' − and + are in the body font, as on the GM screen (they sat 2 to 4 px low, 12-16)", fam[0].split(",")[0].strip() == fam[1].split(",")[0].strip(), fam)
        check("phone: the crew's turn, decide together who goes", (await word()).lower() == "crew's turn" and "decide together" in (await line()).lower(), await line())
        check("no page errors (phone turns1216)", not errs, errs[:2])

async def frame1211(b):
    """2026-12-11 the phone as a PADD: rank, ship and stardate in the header, the department's uniform colour, Red Alert
    on the frame, the hit as an incoming hail with the GM screen's words."""
    with Server(8862 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("""() => { const c = charById('pc1'); c.rank = 'Lieutenant'; c.role = 'Science Officer'; state.stardate = '47634.4';
          setAlert(state.chars.find(x => x.name === 'USS Calloway'), 'red'); save(); renderRoster(); renderScene(); }""")
        for _ in range(20):
            await settle(300)
            if await pl.evaluate("!!(pub.me && pub.me.rank)"): break
        head = (await pl.inner_text(".pWho")).lower()
        # with none typed, the server works it out from the campaign year (Core p. 16; ruling R91), the same as the GM screen
        await gm.evaluate("state.stardate = ''; state.campaign = Object.assign({}, state.campaign || {}, {year: 2371}); state.sdDate = {m: 7, d: 1}; save()"); await settle(800)
        check("the phone's calculated stardate matches the GM screen's", await pl.evaluate("pub.stardate") == await gm.evaluate("stardateNow()") == "48495.9", [await pl.evaluate("pub.stardate"), await gm.evaluate("stardateNow()")])
        check("PADD header: rank, ship, stardate", "lt. t'lir" in head and "uss calloway" in head and "stardate 47634.4" in head, head[:120])
        check("PADD header: the science department's blue", "#6F9BE0" in (await pl.get_attribute(".pWho", "style") or ""))
        check("Red Alert colours the phone's frame, not its buttons", await pl.evaluate("document.body.dataset.alert") == "red"
              and await pl.evaluate("getComputedStyle(document.querySelector('.pWho .btn')).backgroundColor") == "rgb(142, 154, 192)")
        await gm.evaluate("hitDlg(charById('pc1'))"); await gm.wait_for_timeout(150); await gm.click('[data-h="ask"]'); await settle(900)
        txt = (await pl.inner_text("#dlgBody")).lower()
        check("the hit arrives as an incoming hail: Evade or Take the hit", "incoming hail" in txt and "evade: take" in txt and "take the hit" in txt, txt[:160])
        check("no page errors (phone frame1211)", not errs, errs[:2])

async def trauma1225(b):
    """2026-12-25, ruling R125: Trauma on the phone (23rd Century Campaign Guide p. 21), with the switch on: a Trauma shows
    its Stress cost; complying gives 2 Stress back and 1 Determination, and its complication's potency gives more; a
    Fatigued player can't draw on it; Undo puts a challenge back."""
    with Server(8873 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, ph, errs = await gm_and_player(b, srv)
        await gm.evaluate("""() => { state.campaign = Object.assign(campDefault(), {trauma: true}); const c = charById('pc1');
          c.values = ['Never again', 'Logic first']; c.trauma = ['Never again']; c.stress = 3; c.det = 1; c.traits = ['Human', 'Lost hand']; c.scars = [{name: 'Lost hand', kind: 'physical'}];
          traumaSync(c, true); save(); renderRoster(); }""")
        await settle(900)
        me = await ph.inner_text("#me")
        check("phone: the Trauma shows its cost, the scar is marked", "Trauma: 1 Stress" in me and "Lost hand (scar)" in me, me[:400])
        await ph.click('[data-useval="Never again"]'); await ph.wait_for_timeout(150)
        t = await ph.inner_text("#dlgBody")
        check("phone: the Trauma's sheet says what spending costs and what comply does", "costs you 1 Stress" in t and "recover 2 Stress" in t, t[:300])
        await ph.click('[data-vu="comply"]'); await ph.click('.valGo [data-vu="comply"]'); await settle(900)
        c = await gm.evaluate("[charById('pc1').stress, charById('pc1').det, state.inbox.some(x => x.trauma)]")
        check("comply from the phone: 2 Stress back, 1 Determination, the complication waits", c == [1, 2, True], c)
        await gm.evaluate("compTraitDlg(state.inbox.find(x => x.trauma))"); await gm.wait_for_timeout(100)
        await gm.fill("#ctName", "Shaking hands"); await gm.fill("#ctPot", "1"); await gm.click('[data-ct="add"]'); await gm.wait_for_timeout(100)
        check("its trait with 1 potency added: 1 more Stress back", await gm.evaluate("[charById('pc1').stress, cur().traits.find(t => t.name === 'Shaking hands').potency]") == [0, 2])
        await gm.evaluate("charById('pc1').stress = charById('pc1').stressMax; save(); renderRoster()"); await settle(900)
        await ph.click('[data-useval="Never again"]'); await ph.wait_for_timeout(150)
        check("phone: Fatigued, the Trauma can't pay for Determination", "can't suffer the Stress" in await ph.inner_text("#dlgBody") and await ph.locator('[data-vu="po"]').count() == 0)
        await ph.click('[data-vu="challenge"]'); await ph.click('.valGo [data-vu="challenge"]'); await settle(900)
        c = await gm.evaluate("[isChallenged(charById('pc1'), 'Never again'), charById('pc1').det, state.detOffers.some(x => x.k === 'tchal')]")
        check("challenge from the phone: crossed out, no Determination, Incoming waits", c == [True, 2, True], c)
        if await gm.locator('#inList [data-inopen="__justin"]').count(): await gm.click('#inList [data-inopen="__justin"]')  # the Just in group folds behind the To handle card
        await tap_in(gm, '[data-spu="undo"]'); await settle(600)
        c = await gm.evaluate("[isChallenged(charById('pc1'), 'Never again'), state.detOffers.some(x => x.k === 'tchal')]")
        check("Undo puts the challenge back", c == [False, False], c)
        check("no page errors (phone trauma1225)", not errs, errs[:2])

# every test part is a top-level "async def name(b):", run in the order written (no hand-kept list: it conflicted in
# every merge, 12-25). Run one: python3 tools/phone_test.py name
def parts():
    import inspect
    src = open(__file__).read()
    return [(n, globals()[n]) for n in re.findall(r"^async def ([A-Za-z0-9_]+)\(b\):", src, re.M)]

async def review1231(b):
    """2026-12-31, what the player reviewer found: a hit that isn't sent, a window that slides away, the pool after buying
    dice, and a species ability's bonus Momentum"""
    with Server(8872 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"])
        await gm.evaluate("""() => { const c = charById('pc1'), k = charById('kw'); c.species = 'Andorian'; c.traits = ['Andorian']; c.special = [{name: 'Intense', text: ''}]; c.attacks = [{name: 'Phaser type-2', type: 'Ranged', injury: 'Stun/Deadly', severity: 3, size: '1H', qualities: ''}];
          k.hidden = false; k.sceneId = c.sceneId; state.momentum = 0; state.threat = 2; save(); renderRoster(); }"""); await settle(900)
        await pl.click('[data-pa="attack"]'); await pl.select_option("#pT", "kw"); await pl.locator('#dlgBody .btn.pri').last.click(); await pl.wait_for_timeout(300)
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 2"); await pl.click("#rGo"); await settle(500)
        seen = await pl.evaluate("""() => { const b = document.querySelector('[data-r="hit"]').getBoundingClientRect(), d = document.querySelector('.rBar').getBoundingClientRect(); return [b.bottom <= d.top && b.top >= 0, getComputedStyle(document.querySelector('.rBar [data-r]:not([hidden])') || document.querySelector('[data-r=new]')).display, document.querySelector('#rSent').textContent]; }""")
        check("a hit to send: its button is in sight, New roll isn't, and the words say so", seen[0] and seen[1] == "none" and "Now send the hit" in seen[2], seen)
        await pl.click("#dlgCancel"); check("Close says the hit isn't sent", "haven't sent the hit" in await pl.inner_text("#pWarn") and await pl.evaluate("document.querySelector('#dlg').open"))
        await pl.click('[data-r="hit"]'); await settle(600); check("then it goes", await gm.evaluate("state.pendingHits.length") == 1)
        pos = await pl.evaluate("""async () => { const d = document.querySelector('#dlg'), t = d.getBoundingClientRect().top; scrollTo(0, 400); await new Promise(r => setTimeout(r, 100)); return [getComputedStyle(d).position, Math.abs(d.getBoundingClientRect().top - t) < 2]; }""")
        check("an open window stays put when the page moves", pos == ["fixed", True], pos)
        await pl.evaluate("document.querySelector('#dlg').close()")
        # two dice bought with Threat, and a success: 1 bonus Momentum for each, counted, spent first and never saved
        await pl.click("#rollBtn"); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="security"]')
        await pl.evaluate("() => { $('#rMore') && ($('#rMore').open = true); $('#rBuy').value = '2'; $('#rBuy').dispatchEvent(new Event('input', {bubbles: true})); }")
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "2 3 20 19"); await pl.click("#rGo"); await settle(900)
        t = await pl.inner_text("#rResult"); check("Intense: 2 bonus Momentum, to spend now", "1 MOMENTUM, AND 2 BONUS" in t.upper(), t[:700])
        check("only the roll's own Momentum can be saved", (await pl.inner_text("#rDone")).strip().upper() == "DONE: 1 TO THE POOL", await pl.inner_text("#rDone"))
        await pl.click('[data-r="sp"][data-k="trait"][data-d="1"]'); check("the bonus is spent first", (await pl.inner_text("#rDone")).strip().upper() == "DONE: 1 TO THE POOL", await pl.inner_text("#rDone"))
        await pl.click("#rDone"); await settle(700); check("and the pool gets 1", await gm.evaluate("state.momentum") == 1, await gm.evaluate("state.momentum"))
        await gm.evaluate("state.momentum = 0; save()"); await settle(600)
        await gm.evaluate("applyAction({t: 'draw', charId: 'pc1', d: 1})"); check("an empty pool gives nothing", await gm.evaluate("state.momentum") == 0)
        # Close on "You're hit" leaves a button that brings it back; a Deadly hit says it can kill
        await shut(pl)
        await gm.evaluate("(() => { hitDlg(charById('pc1')); $('#hSev').value = 4; $('#hType').value = 'Deadly'; $('#hName').value = 'Disruptor burn'; $('#dlgBody').oninput(); })()")
        await gm.click('[data-h="ask"]'); await settle(700)
        check("a Deadly hit: taking it says the character is dying", "dying" in await pl.inner_text('[data-hit="take"]'))
        await pl.click("#dlgCancel"); await pl.wait_for_timeout(200); check("closing it leaves a button above the sheet", "YOU'RE HIT" in (await pl.inner_text("#pWaitBox")).upper(), await pl.inner_text("#pWaitBox"))
        await pl.click('[data-wait="hit"]'); await pl.click('[data-hit="take"]'); await settle(900)
        check("answered: the button is gone, and the character is dying", (await pl.inner_text("#pWaitBox")).strip() == "" and await gm.evaluate("isDying(charById('pc1'))"))
        check("the phone keeps the message until it is closed", "dying" in await pl.inner_text("#pNoteBar") and await pl.evaluate("$('#pNoteBar').dataset.keep") == "1")
        # the medic's phone: who is dying, a First Aid roll, and one tap to revive
        await gm.evaluate("""() => { const m = JSON.parse(JSON.stringify(charById('pc1'))); Object.assign(m, {id: 'med', name: 'Ilen Torrak', defeated: false, injuries: [], stress: 0, focuses: ['Emergency Medicine']}); m.departments.medicine = 4; state.chars.push(m); closeDlg(); save(); renderRoster(); }"""); await settle(600)
        md = await b.new_page(viewport={"width": 390, "height": 844}); await md.add_init_script("localStorage.setItem('sta.me', 'med')"); await md.goto(pl.url); await settle(1200)
        check("a crewmate's phone says who is dying and how to help", "is dying" in await md.inner_text("#mePanel") and "Daring + Medicine, Difficulty 2" in await md.inner_text("#mePanel"), (await md.inner_text("#mePanel"))[:400])
        await gm.evaluate("aidDlg(charById('pc1'))"); check("First Aid starts on the best medic", await gm.input_value("#aidW") == "med")
        await gm.click('[data-aid="revive:-1:phone"]'); await settle(900)
        check("the roll arrives filled in, and asks for a focus", await md.input_value("#rAttr") == "daring" and await md.input_value("#rDept") == "medicine" and await md.input_value("#rDiff") == "2" and "Pick a focus" in await md.inner_text("#rHeadW"), await md.inner_text("#rHeadW"))
        await md.select_option("#rMode", "manual"); await md.fill("#rDice", "1 2"); await md.click("#rGo"); await settle(900)
        check("the GM gets one button for it; nothing has changed yet", await gm.evaluate("charById('pc1').defeated") and await gm.locator('[data-aidc="go"]').count() == 1)
        await tap_in(gm, '[data-aidc="go"]'); await settle(700)
        v = await gm.evaluate("[charById('pc1').defeated, charById('pc1').injuries.length, state.aidCalls.length]"); check("revived: no longer Defeated, still Injured", v == [False, 1, 0], v)
        check("the patient's phone says so", "You are revived by Ilen Torrak" in await pl.inner_text("#pNoteBar"), await pl.inner_text("#pNoteBar"))
        await md.close()
        # ships in the scene aren't targets for a hand weapon
        await gm.evaluate("(() => { state.chars = state.chars.filter(x => x.id !== 'kw'); const e = Object.values(byId).find(x => x.ship && /Warbird/.test(x.title)); const s = fromShip(e.ship, 'Warbird'); s.sceneId = charById('pc1').sceneId; s.hidden = false; s.side = 'gm'; state.chars.push(s); save(); renderRoster(); })()"); await settle(800)
        await pl.click('[data-pa="attack"]'); t = await pl.inner_text("#dlgBody"); check("a ship is no target for a phaser: the phone says who fires", "tactical" in t and await pl.locator("#pT").count() == 0, t[:200]); await shut(pl)
        check("no page errors (review1231)", not errs, errs[:2])
async def cast1228(b):
    """2026-12-28, the cast tracker (Core pp. 144 to 146): a player browses the supporting cast and asks to play one; the GM
    approves, which uses Crew Support; the player chooses the improvement of one who is back; then goes back to their own."""
    with Server(8852 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("""() => { const sh = state.chars.find(isShip); sh.crewSupport = 2; state.missionNo = 2; state.missionTitle = 'Ashes';
          const mk = (id, name, o) => state.chars.push(Object.assign({id, name, kind: 'support', sceneId: 'off', rank: '', species: 'Bajoran', traits: ['Bajoran', 'Nurse'], attributes: {control: 10, daring: 8, fitness: 7, insight: 10, presence: 9, reason: 9}, departments: {command: 1, conn: 2, engineering: 2, security: 1, medicine: 4, science: 3},
            focuses: ['Triage'], values: [], special: [], dept: 'medicine', improved: {}, stress: 0, stressMax: 0, det: 0, injuries: [], attacks: [], introM: 1, missions: [{n: 1, t: 'The Long Quiet'}], castNote: 'SECRET-CAST'}, o));
          mk('s1', 'Tolan', {special: [{name: 'Orb Experience', ability: false}, {name: 'Indefatigable', text: ''}]}); mk('s2', 'Vesh', {dept: 'security', introM: 2, sceneId: cur().id}); mk('s3', 'Ibarra', {supervisory: true, dept: 'engineering', values: ['Do it right']}); save(); renderRoster(); }""")
        await settle(900)
        await pl.click('[data-pa="cast"]'); t = await pl.inner_text("#dlgBody"); await pl.screenshot(path="/tmp/cast_phone1.png")
        check("the phone lists who is on this mission and who is available", "ON THIS MISSION" in t.upper() and "AVAILABLE: 2 CREW SUPPORT LEFT" in t.upper() and "Uses 2 Crew Support" in t, t)
        check("the GM's note on them is not sent", "SECRET-CAST" not in await pl.evaluate("JSON.stringify(pub)"))
        await pl.click('[data-cast="s1"]'); t = await pl.inner_text("#dlgBody"); await pl.screenshot(path="/tmp/cast_phone2.png")
        check("their sheet, the cost and the improvement due", "The Long Quiet" in t and "Triage" in t and "1 Crew Support (2 left)" in t and "choose one improvement" in t, t)
        ab = await pl.evaluate("[...document.querySelectorAll('#dlgBody .abF')].map(d => { d.open = true; return d.innerText.replace(/\\s+/g, ' '); })"); await pl.screenshot(path="/tmp/cast_phone4.png")
        check("each of their abilities has its label and opens to what it does", len(ab) == 2 and "Bajoran talent" in ab[0] and "General talent" in ab[1] and all("Effect" in x and "Page Core Rulebook p." in x for x in ab) and "a task you failed earlier" in ab[1], ab)
        await pl.click('[data-castask="s1"]'); await settle(900)
        check("the GM is asked in Incoming", "player asks to play Tolan" in await gm.inner_text("#inList"), await gm.inner_text("#inList"))
        await tap_in(gm, '[data-cq="go"]'); await gm.wait_for_timeout(150); await gm.screenshot(path="/tmp/cast_gm1.png")
        t = await gm.inner_text("#dlgBody"); check("the GM sees the cost before saying yes", "2 \u2192 1" in t and "1 improvement" in t, t)
        await gm.click('[data-castq="ok"]'); await settle(1200)
        check("approved: the phone plays Tolan, 1 Crew Support used", (await pl.inner_text("#me h1")).title() == "Tolan" and await gm.evaluate("state.crewSupport.used") == 1 and await gm.evaluate("[charById('s1').playedBy, charById('s1').sceneId === cur().id, !!charById('s1').unctl].join()") == "pc1,true,false", await pl.inner_text("#me"))
        await pl.reload(); await pl.wait_for_timeout(1000); check("a reload keeps them playing Tolan", (await pl.inner_text("#me h1")).title() == "Tolan")
        await pl.click('[data-pa="improve"]'); await pl.screenshot(path="/tmp/cast_phone3.png"); await pl.click('[data-imp="attr"]'); await pl.select_option("#pImpV", "reason", force=True); await pl.click('[data-impgo="attr"]'); await settle(900)
        check("the player's improvement is applied once", await gm.evaluate("[charById('s1').attributes.reason, charById('s1').improved.attr, !!charById('s1').impDue].join()") == "10,1,false" and await pl.locator('[data-pa="improve"]').count() == 0)
        await gm.evaluate("applyAction({t: 'improve', charId: 's1', w: 'dept', v: 'medicine'})"); check("no second improvement without one due", await gm.evaluate("charById('s1').departments.medicine") == 4)
        await pl.click('[data-pa="cast"]'); await pl.click('[data-cast="s2"]'); await pl.click('[data-castask="s2"]'); await settle(900); await tap_in(gm, '[data-cq="go"]'); await gm.click('[data-castq="ok"]'); await settle(1200)
        check("changing to one already on the mission is free, and the first is uncontrolled", (await pl.inner_text("#me h1")).title() == "Vesh" and await gm.evaluate("[state.crewSupport.used, charById('s1').unctl, charById('s1').playedBy].join()") == "1,true,")
        await pl.click('[data-pa="castback"]'); await settle(1200)
        check("back to their own character", (await pl.inner_text("#me h1")).upper().startswith("T'LIR") and await gm.evaluate("[charById('s2').unctl, charById('s2').playedBy].join()") == "true,", await pl.inner_text("#me h1"))
        await pl.wait_for_timeout(400); check("and they stay there", (await pl.inner_text("#me h1")).upper().startswith("T'LIR"))
        await pl.click('[data-pa="cast"]'); check("too little Crew Support: shown, not to be picked", await pl.is_disabled('[data-cast="s3"]')); await shut(pl)
        await pl.click('[data-pa="cast"]'); await pl.click('[data-cast="s1"]'); await pl.click('[data-castask="s1"]'); await settle(900); await tap_in(gm, '[data-cq="no"]'); await settle(900)
        check("declined: the player is told, nothing changes", "declined" in await pl.inner_text("body") and (await pl.inner_text("#me h1")).upper().startswith("T'LIR")); await shut(pl)
        await gm.evaluate("castPlay(charById('s2'), charById('pc1'))"); await settle(1200); check("playing Vesh again", (await pl.inner_text("#me h1")).title() == "Vesh")
        await gm.evaluate("castDlg('sup', 's2')"); await gm.click('[data-castdo="dead"]'); await settle(1200)
        check("a character who dies sends the phone home and leaves the players' list", (await pl.inner_text("#me h1")).upper().startswith("T'LIR") and "Vesh" not in await pl.evaluate("JSON.stringify([pub.cast, pub.pcs])"))
        check("no page errors (cast)", not errs, errs[:3])


async def recheck1230(b):
    """2026-12-30, the recheck on the phone: the pool spent with a roll's own Momentum and put back if it isn't, Deep
    Determination paid from the roll first, a hard-to-hit target (Hyper-Agile) without its rule named."""
    with Server(8874 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        async def roll(dice):
            await pl.click('#rollBtn'); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]')
            await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", dice); await pl.click("#rGo"); await settle(600)
        await gm.evaluate("state.momentum = 3; save(); pools()"); await settle(600)
        await roll("1 4")
        await pl.click('[data-r="draw"][data-d="1"]'); await settle(700)
        check("phone: one from the pool to spend with the roll's own", await gm.evaluate("state.momentum") == 2 and await pl.inner_text('#rResult [data-r="draw"][data-d="-1"] + output') == "1")
        await pl.click('[data-r="draw"][data-d="-1"]'); await settle(700)
        check("phone: and back", await gm.evaluate("state.momentum") == 3)
        await pl.click('[data-r="draw"][data-d="1"]'); await settle(700); await pl.click('[data-r="sp"][data-k="info"][data-d="1"]'); await pl.click("#rDone"); await settle(900)
        check("phone: 2 of its own and 1 drawn, 1 spent, 2 saved: the pool is 4", await gm.evaluate("state.momentum") == 4, await gm.evaluate("state.momentum"))
        # Deep Determination: 1 success over the Difficulty is 2 Momentum, the pool pays the third
        await gm.evaluate("(() => { const c = charById('pc1'); c.det = 1; c.special = [{name: 'Deep Determination', text: ''}]; c.values = ['Duty']; state.momentum = 1; save(); renderRoster(); pools(); })()"); await settle(900)
        await roll("1 4")
        n = await pl.locator('[data-r="deep"]').count()
        check("phone: Deep Determination counts the roll's Momentum and the pool together (Species p. 68)", n == 1, await pl.inner_text("#rResult"))
        if n:
            await pl.click('[data-r="deep"]'); await settle(900)
            r = await gm.evaluate("[state.momentum, charById('pc1').det]"); check("phone: the roll's own pays first", r == [0, 2], r)
            await pl.click("#rDone"); await settle(700); check("phone: and isn't saved as well", await gm.evaluate("state.momentum") == 0, await gm.evaluate("state.momentum"))
        # Hyper-Agile (p. 351): the phone adds the Difficulty and doesn't name the rule
        await gm.evaluate(NPC, ["Klingon Warrior", "kw"]); await gm.evaluate("(() => { const k = charById('kw'); k.special = list(k.special).concat({name: 'Hyper-Agile', text: 'x'}); save(); renderRoster(); })()"); await settle(900)
        r = await pl.evaluate("(() => { const t = pub.scene.turns.find(x => x.id === 'kw'); return [t.hard, attackStance({stance: {}, hard: !!t.hard}, {melee: false}).diff, attackStance({stance: {}, hard: true}, {melee: true}).diff]; })()")
        check("phone: a hard target adds 1 to a ranged attack, not a melee one", r == [1, 1, 0] and "Hyper" not in await pl.evaluate("JSON.stringify(pub.scene)"), r)
        check("no page errors (phone recheck1230)", not errs, errs[:3])


async def oon1231(b):
    """2026-12-31, Out of Necessity on a phone (Species p. 61; R122): a Deadly attack that succeeds can give its 1 Threat back,
    once a mission."""
    with Server(8876 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("(() => { const p = charById('pc1'); p.special = list(p.special).concat({name: 'Out of Necessity', text: 'x'}); p.oonM = 0; state.threat = 6; save(); })()"); await settle(900)
        r = []
        for won, dt in ((True, 1), (True, 0), (False, 1)):
            r.append(await pl.evaluate("([ok, dt]) => { roll = {dice: [1, 2], deadT: dt, tal: {}}; return String(pDetHtml({ok})).includes('data-r=\"oon\"'); }", [won, dt]))
        check("phone: Out of Necessity offered after a Deadly attack that succeeded, not a Stun one or a miss (R122)", r == [True, False, False], r)
        # a real Deadly attack: roll it, see its Threat go in, take it back
        await gm.evaluate(NPC, ["Klingon Warrior", "npc1"]); await gm.evaluate("(() => { const k = charById('npc1'); k.hidden = false; state.momentum = 0; state.threat = 5; charById('pc1').attacks = [{name: 'Phaser type-2', type: 'Ranged', injury: 'Stun or Deadly', severity: 4, size: '1H', qualities: ''}]; save(); renderRoster(); })()"); await settle(900)
        await pl.click('#me [data-pa="attack"]'); await pl.select_option("#pT", "npc1"); await pl.evaluate("(() => { const i = $('#pI'); i.value = 'Deadly'; i.dispatchEvent(new Event('input', {bubbles: true})); if ($('#pO').checked) $('#pO').click(); })()"); await patk_go(pl); await pl.wait_for_timeout(200)
        await pl.evaluate("(() => { const m = $('#rMode'); if (m) { m.value = 'manual'; m.dispatchEvent(new Event('input', {bubbles: true})); } })()"); 
        await pl.evaluate("(() => { const f = $('#rDice'); if (f) { f.value = '1 1'; f.dispatchEvent(new Event('input', {bubbles: true})); } })()"); await pl.click("#rGo"); await settle(900)
        r = [await gm.evaluate("state.threat"), await pl.locator('[data-r="oon"]').count()]; check("phone: a Deadly attack adds 1 Threat, and Out of Necessity is offered with the result (R122)", r == [6, 1], r)
        await pl.click('[data-r="oon"]'); await settle(900)
        r = [await gm.evaluate("[state.threat, charById('pc1').oonM]"), await pl.evaluate("(() => { roll = {dice: [1, 2], deadT: 1, tal: {}}; return String(pDetHtml({ok: true})).includes('data-r=\"oon\"'); })()")]
        await pl.evaluate("send({t: 'detroll', k: 'oon'})"); await settle(700)
        check("phone: the Threat comes back once a mission, and it isn't offered again (R122)", r == [[5, 1], False] and await gm.evaluate("state.threat") == 5, r)
        await shut(pl)
        # a prone target: the phone asks how far off, for a ranged attack only (R18)
        await gm.evaluate("(() => { charById('npc1').stance = {prone: true}; charById('pc1').attacks = [{name: 'Phaser type-2', type: 'Ranged', injury: 'Stun', severity: 4, size: '1H', qualities: ''}, {name: 'Knife', type: 'Melee', injury: 'Deadly', severity: 2, size: '1H', qualities: ''}]; save(); })()"); await settle(900)
        q = await pl.evaluate("""() => { const keep = roll; const b = document.querySelector('#me [data-pa="attack"]'); b.click(); const out = {}; const s = $('#pW'), t = $('#pT'); t.value = 'npc1'; t.dispatchEvent(new Event('input', {bubbles: true}));
          [...s.options].forEach(o => { s.value = o.value; s.dispatchEvent(new Event('input', {bubbles: true})); out[/Knife/.test(o.text) ? 'melee' : 'ranged'] = $('#pFarW').hidden; }); $('#dlg').close(); roll = keep; return out; }""")
        check("phone: From Medium range or further, for a ranged attack on a prone target only (R18)", q == {"ranged": False, "melee": True}, q)
        check("no page errors (oon1231)", not errs, errs[:3])


async def direct1231(b):
    """2026-12-31, Direct from a phone (Core p. 289; ruling R190): the leader's phone offers it; an ally with no phone waits in
    Incoming and the GM's roller opens with the leader set; an ally on a phone gets the leader's die on their next roll."""
    with Server(8875 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await gm.evaluate("""() => { const c = charById('pc1'), k = Object.assign(JSON.parse(JSON.stringify(c)), {id: 'rey', name: 'Reyes', kind: 'support', unctl: true, rank: 'Ensign'}); c.rank = 'Captain'; c.acted = false; state.chars.push(k); state.momentum = 3; save(); renderRoster(); pools(); }"""); await settle(900)
        check("phone: the one in charge can Direct", await pl.locator('[data-pa="direct"]').count() == 1)
        await pl.click('[data-pa="direct"]'); t = await pl.inner_text("#dlgBody")
        check("phone: Direct says who, that it costs 1 Momentum, and the die", "Reyes" in t and "your GM rolls" in t and "1 Momentum" in t and "Control + Command" in t, t)
        await pl.click('[data-pdir="go"]'); await settle(900)
        inc = await gm.inner_text("#inList")
        check("the GM screen has the order waiting, nothing paid yet", "directs" in inc.lower() and "Reyes" in inc and await gm.evaluate("state.momentum") == 3, inc)
        await gm.evaluate("directAct(state.directs[0].id, 'go')"); await settle(300)
        r = await gm.evaluate("[$('#rWho').value, $('#rDir').value, $('#rAsst').value, state.directs.length]"); check("Open the roll: Reyes rolls, directed by T'Lir", r == ["rey", "pc1", "pc1", 0], r)
        await gm.evaluate("closeDlg()")
        # the other way: an NPC-side captain orders the player on the phone
        await gm.evaluate("""() => { const c = charById('pc1'), k = charById('rey'); c.rank = 'Lieutenant'; k.rank = 'Captain'; k.unctl = false; k.attributes.control = 10; k.departments.command = 4; save(); renderRoster(); }"""); await settle(700)
        check("phone: no longer in charge, no Direct", await pl.locator('[data-pa="direct"]').count() == 0)
        await gm.evaluate("(() => { playerDirect(charById('rey'), {to: 'pc1'}); save(); pools(); renderRoster(); })()"); await settle(900)
        check("the Momentum is spent, and the leader has acted", await gm.evaluate("[state.momentum, charById('rey').acted, charById('pc1').xMaj === charRound(charById('pc1'))].join()") == "2,true,true")
        check("phone: told to act now", "directs you" in await pl.inner_text("#me"))
        await pl.click("#rollBtn"); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]'); await pl.fill("#rDiff", "1"); await pl.dispatch_event("#rDiff", "input")
        await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "1 20"); await pl.fill("#rADie2", "3"); await pl.dispatch_event("#rADie2", "input"); await pl.click("#rGo"); await settle(900)
        t = await gm.evaluate("state.log.map(x => x.text).join(' | ')"); check("phone: the leader's die is in the roll", "Reyes 3" in t, t[-300:])
        check("used once", await gm.evaluate("!charById('pc1').directed") and "directs you" not in await pl.inner_text("#me"))
        await pl.evaluate("document.querySelector('#dlg').close()"); await pl.click("#rollBtn"); check("phone: the next roll has no such die", await pl.locator("#rADie2").count() == 0)
        check("no page errors (direct1231)", not errs, errs[:3])


async def shiphit0101(b):
    """2027-01-01, the committee's lost ship hits: a player's hit with the ship's weapons waits in To handle on the GM screen until it is applied, even if the
    player closes the phone's window; the phone's Send button and the GM's Apply button are in sight; the GM's own shot warns before it is dropped."""
    with Server(8881 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        fix = lambda pg, d: pg.evaluate("v => { const q = v.slice(), g = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = a => (a instanceof Uint32Array && q.length ? ((a[0] = q.shift() - 1), a) : g(a)); window.unfix = () => { crypto.getRandomValues = g; }; }", d)
        await gm.evaluate("""() => { const s = state.chars.find(x => x.name === 'USS Calloway'); s.sceneId = cur().id; s.disarmed = false; const e = fromShip({id: 'x', name: 'Raider', scale: 4, systems: {communications: 9, computers: 10, engines: 10, sensors: 11, structure: 9, weapons: 10}, departments: {command: 3, conn: 2, engineering: 3, medicine: 1, science: 3, security: 3}, weapons: [{name: 'Phaser banks', range: 'Medium', damage: 8}]}, 'Raider', 'gm');
          e.id = 'rd'; e.sceneId = cur().id; e.hidden = false; e.shieldsDown = false; e.shields = e.shieldsMax; state.chars.push(e); save(); renderRoster(); fireDlg(s); }"""); await settle(600)
        await gm.evaluate("(() => { const s = $('#fBy'); if (s) { s.value = 'pc1'; s.dispatchEvent(new Event('input', {bubbles: true})); } })()"); await gm.click("#fPhone"); await settle(900)
        check("phone: the shot arrives", await pl.evaluate("$('#dlg').open"), await pl.evaluate("document.body.innerText.slice(0, 300)"))
        await fix(pl, [2, 2, 2, 2]); await pl.click("#rGo"); await pl.evaluate("unfix()"); await settle(900)
        seen = "s => { const b = document.querySelector(s), r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.bottom <= innerHeight && (e === b || b.contains(e)); }"
        check("phone: Send the hit is in sight without scrolling", await pl.evaluate(seen, '[data-r="shotsend"]'))
        t = await gm.evaluate("$('#inList').innerText"); check("the GM has a card for the hit at once", "hit Raider" in t and "need you" in (await gm.inner_text("#needBtn")).lower(), t)
        for _ in range(3):  # the player closes the window and its warning
            if await pl.evaluate("$('#dlg').open"): await pl.click("#dlgCancel"); await settle(200)
        check("the player dropped it, and the GM still has it", not await pl.evaluate("$('#dlg').open") and "hit Raider" in await gm.evaluate("$('#inList').innerText"))
        sh = await gm.evaluate("charById('rd').shields"); await gm.click("[data-shot=go]"); await settle(300); check("Apply is at the foot of the window, in sight", await gm.evaluate(seen, '#dlg [data-r="shiphit"]'))
        await gm.click('#dlg [data-r="shiphit"]'); await settle(500); check("applied: shields drop, and the card goes", await gm.evaluate("charById('rd').shields") < sh and "hit Raider" not in await gm.evaluate("$('#inList').innerText"), [sh, await gm.evaluate("charById('rd').shields")])
        await gm.evaluate("closeDlg()")
        for how in ("close", "esc"):  # the GM's own shot
            await gm.evaluate("charById('rd').turns = 0; charById('rd').acted = false; fireDlg(charById('rd'))"); await settle(200); await fix(gm, [2, 2, 2, 2]); await gm.click("[data-f=now]"); await gm.evaluate("unfix()"); await settle(300)
            check("GM's shot: Apply is in sight (" + how + ")", await gm.evaluate(seen, "#rHitS")); go = (lambda: gm.click("#dlgCancel")) if how == "close" else (lambda: gm.keyboard.press("Escape"))
            await go(); check("the first " + how + " says the hit isn't applied", await gm.evaluate("$('#dlg').open") and "isn't applied yet" in await gm.inner_text("#rNote"))
            if how == "close": await gm.click("#rHitS"); await settle(300); check("Apply goes once it is done", not await gm.is_visible("#rHitS"))
            await go(); await settle(100); check("then it closes", not await gm.evaluate("$('#dlg').open"))
        check("no page errors (shiphit0101)", not errs, errs[:3])


async def recheck0101(b):
    """2027-01-01: a message on the phone shows where the player has scrolled to (it used to land above the visible page)."""
    with Server(8880 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        await pl.evaluate("window.scrollTo(0, 700)"); await pl.evaluate("noteBar('Test message')"); await pl.wait_for_timeout(100)
        v = await pl.evaluate("(() => { const n = $('#pNoteBar'), r = n.getBoundingClientRect(), e = document.elementFromPoint(r.left + 30, r.top + r.height / 2); return [scrollY > 300, r.top >= 0 && r.bottom <= innerHeight, n.contains(e)]; })()")
        check("phone: a message is in view after scrolling down", v == [True, True, True], v); check("no page errors (phone recheck0101)", not errs, errs[:3])


async def autoship0102(b):
    """2027-01-02, the players' ship with Extensive Automation (Core p. 223) is in the phones' turn list; any other ship of theirs isn't."""
    with Server(8879 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        t = lambda: pl.evaluate("($('#pTurns') || {}).textContent || ''")
        check("phone: a ship without the talent takes no turns", "Calloway" not in await t(), await t())
        await gm.evaluate("() => { const c = state.chars.find(x => x.name === 'USS Calloway'); c.special = [{name: 'Extensive Automation', text: 'x'}]; c.sceneId = cur().id; save(); renderRoster(); }"); await settle(900)
        check("phone: with it, the ship is ready in the crew's turns", re.search(r"Turns: [^.]*USS Calloway: ready", await t()), await t())
        await gm.evaluate("() => { const c = state.chars.find(x => x.name === 'USS Calloway'); c.turns = 1; c.acted = true; save(); renderRoster(); }"); await settle(900)
        check("phone: and acted after its turn", "USS Calloway: acted" in await t(), await t())
        check("phone: nobody can direct the ship", not await pl.evaluate("pDirWho().some(x => x.ship)"))
        check("no page errors (phone autoship0102)", not errs, errs[:3])


async def awards0101(b):
    """2027-01-01, Starfleet awards on a phone (Core pp. 173 to 175; awards.js): offered when they can be used, and the GM screen keeps count."""
    with Server(8877 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm, pl, errs = await gm_and_player(b, srv)
        aw = ["Star Cross", "Legion of Honor", "Palm Leaf of (X) Peace Mission", "Starfleet Citation for Conspicuous Gallantry", "Starfleet Decoration of Gallantry", "Karagite Order of Heroism"]
        await gm.evaluate("aw => { const c = charById('pc1'); c.awards = aw; c.stress = 0; c.stressMax = 10; c.attributes.daring = 20; c.departments.command = 3; c.focuses = ['Tactics']; state.momentum = 4; state.threat = 3; save(); pools(); renderRoster(); }", aw); await settle(900)
        left = lambda n: gm.evaluate("n => awLeft(charById('pc1'), n)", n)
        t = await pl.evaluate("$('#me').textContent"); check("phone: the sheet lists the awards and that they aren't used", "Star Cross" in t and "Not used yet" in t)
        async def roll(attr, dept, diff, dice, tick="", focus=False, buy=0):
            await pl.evaluate("document.querySelector('#dlg').close()"); await pl.click("#rollBtn")
            await pl.click(f'[data-pickfor="rAttr"] [data-pk="{attr}"]'); await pl.click(f'[data-pickfor="rDept"] [data-pk="{dept}"]'); await pl.fill("#rDiff", str(diff)); await pl.dispatch_event("#rDiff", "input")
            if focus: await pl.select_option("#rFocusSel", "Tactics")
            if buy: await pl.evaluate("n => { $('#rBuy').value = n; $('#rUseM').checked = false; $('#rBuy').dispatchEvent(new Event('input', {bubbles: true})); }", buy)
            if tick: await pl.check(tick); await settle(150)
            if dice: await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", dice); await pl.dispatch_event("#rDice", "input")
            await pl.click("#rGo"); await settle(900)
        box = lambda: pl.evaluate("[...document.querySelectorAll('.awBox [data-r=aw]')].map(x => x.dataset.k).join()")
        await roll("control", "command", 1, "6 20", '#rTal [data-tk]', True)
        check("phone: Star Cross doubles the focus range and is used on the GM screen", await left("Star Cross") == 0 and await pl.evaluate("roll.s.sdept") == 6, await pl.evaluate("roll.s.sdept"))
        check("phone: the Legion of Honor offers both of its uses", await box() == "legion,legcomp", await box())
        await pl.click('.awBox [data-k="legcomp"]'); await settle(900); check("phone: the complication is ignored, and used", await left("Legion of Honor") == 0 and await pl.evaluate("roll.comps") == 0 and await box() == "", await box())
        await gm.evaluate("awMark(charById('pc1'), AW.legion, -1); save(); renderRoster()"); await settle(900); await roll("control", "command", 0, "6 7"); await pl.click('.awBox [data-k="legion"]'); await settle(900)
        check("phone: 2 bonus Momentum to spend now", "2 bonus" in (await pl.inner_text("#rResult")).lower() and await left("Legion of Honor") == 0)
        await roll("control", "command", 1, "6 7 8", buy=1); check("phone: the Citation after dice bought with Threat", await box() == "cite", await box())
        th = await gm.evaluate("state.threat"); await pl.click('.awBox [data-k="cite"]'); await settle(900); check("phone: at or under Daring, 1 Threat comes out", await gm.evaluate("state.threat") == th - 1 and await left("Starfleet Citation for Conspicuous Gallantry") == 0 and "1 Threat is taken out" in await pl.inner_text("#rResult"))
        await gm.evaluate("state.momentum = 3; save(); pools()"); await settle(900); th = await gm.evaluate("state.threat"); await roll("presence", "command", 2, "", "#rPalm")
        check("phone: the Palm Leaf succeeds for 2 Momentum with no dice or Threat", await gm.evaluate("[state.momentum, state.threat].join()") == "1,%d" % th and await pl.evaluate("[tally().ok, roll.dice.length].join()") == "true,0" and await left("Palm Leaf of (X) Peace Mission") == 0)
        check("the GM's log says how", "the Palm Leaf" in await gm.evaluate("state.log.map(x => x.text).join('|')")); await pl.evaluate("document.querySelector('#dlg').close()")
        await gm.evaluate("hitDlg(charById('pc1')); $('#hSev').value = 5; askHit(charById('pc1'), {sev: 5, type: 'Stun', name: ''})"); await settle(900); t = await pl.inner_text("#dlgBody")
        check("phone: a hit offers the Decoration of Gallantry and the Karagite Order", "take 3 stress" in t.lower() and "evade for free" in t.lower(), t); await pl.click('[data-hit="half"]'); await settle(900)
        check("half the Severity in Stress, and used", await gm.evaluate("charById('pc1').stress") == 3 and await left("Starfleet Decoration of Gallantry") == 0)
        await gm.evaluate("charById('pc1').stress = 10; askHit(charById('pc1'), {sev: 2, type: 'Stun', name: ''})"); await settle(900); await pl.click('[data-hit="kara"]'); await settle(900)
        check("phone: Fatigued, the Karagite Order still avoids it", await gm.evaluate("[charById('pc1').stress, charById('pc1').injuries.length, charById('pc1').defeated].join()") == "10,0,false")
        await pl.evaluate("[...document.querySelectorAll('[data-awt=back]')].find(x => x.dataset.n === 'Star Cross').click()"); await settle(900); check("phone: the sheet can put one back", await left("Star Cross") == 1)
        # the leader's Pike Medal, used from the ally's phone
        await gm.evaluate("""() => { const c = charById('pc1'), k = Object.assign(JSON.parse(JSON.stringify(c)), {id: 'cap', name: 'Kira', kind: 'pc', rank: 'Captain', awards: [AW.pike], acted: false, detUsed: {}}); c.rank = 'Lieutenant'; c.stress = 0; c.acted = false; c.xMaj = 0; state.chars.push(k); state.momentum = 3; save(); renderRoster(); }"""); await settle(300)
        await gm.evaluate("(() => { playerDirect(charById('cap'), {to: 'pc1'}); save(); pools(); renderRoster(); })()"); await settle(900)
        await pl.click("#rollBtn"); await pl.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pl.click('[data-pickfor="rDept"] [data-pk="command"]'); await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "5 6"); await pl.fill("#rADie2", "14"); await pl.dispatch_event("#rADie2", "input"); await pl.click("#rGo"); await settle(900)
        check("phone: the leader's Pike Medal is offered", await box() == "pike" and "kira" in (await pl.inner_text(".awBox")).lower(), await box())
        await pl.click('.awBox [data-k="pike"]'); await settle(900); check("phone: their die is a 1, and their medal is used", await pl.evaluate("roll.assist2") == 1 and await gm.evaluate("awLeft(charById('cap'), AW.pike)") == 0)
        check("no page errors (awards0101)", not errs, errs[:3])


async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b = await launch(p)
        for name, fn in parts():
            if not only or name in only:
                t0 = time.monotonic(); await fn(b); await close_all(); print("  [%s: %.0f s]" % (name, time.monotonic() - t0))
        await b.close()
    finish("PHONE")
asyncio.run(main())
