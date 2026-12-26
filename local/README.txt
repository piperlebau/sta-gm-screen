STA 2e GM SCREEN - LOCAL TABLE SERVER
=====================================

What this is
  A small program that runs on the GM's Windows computer. The GM gets the full
  GM screen. Every other device on the same Wi-Fi gets a player view: their own
  character, a quick reference, and the live table (Momentum, Threat, scene
  traits, turn order). No accounts are needed.

One-time setup
  1. Install Node.js (LTS version) from https://nodejs.org
     Accept the default options.
  2. Unzip the file. It makes one folder, sta-gm-screen. Put that folder
     somewhere you will find it again, such as Documents.

Each session
  1. Double-click start.bat. A black window opens and your browser opens the
     GM screen at http://localhost:8080
  2. The first time, Windows Firewall asks about Node.js. Tick "Private
     networks" and choose Allow.
  3. Press "Join code" in the left column of the GM screen. Players scan the
     code with their phone camera, or type the address shown (such as
     http://192.168.1.23:8080) into their browser. The black window lists
     the same address.
  4. Leave the black window open while you play. Close it to stop.

Players
  - They pick their character from the list the first time.
  - They can change their own Stress and Determination, and roll dice.
    Rolls can spend Momentum, add Threat, and save Momentum to the pool.
  - They cannot see NPC stat blocks, your notes, or other characters' sheets.
  - Their screen only updates while your GM screen is open in your browser.

Character builder
  - Players can open builder.html at the same address to build a Lifepath
    character, then bring it in with "Load my character".
  - "Campaign" in the left column of the GM screen sets the year,
    which species are allowed and which 24th Century Campaign Guide options
    are open. The builder at the table uses them by itself. For players
    building at home, copy the campaign code from the same window.

Your campaign
  - Saved in campaign.json in this folder. Copy that file to back it up.
  - If you used the Claude-hosted version before, that campaign does not move
    over by itself.

Rulebook PDFs
  - Press "Campaign" in the left column, then "Campaign file", then "set up
    your rulebook PDFs". Or press any page link and choose the PDF there.
    The PDFs stay in your browser. They are not copied into this folder and
    are never sent to players.

If players cannot connect
  - Everyone must be on the same Wi-Fi network.
  - Your Wi-Fi must be set to "Private" in Windows (Settings > Network >
    Wi-Fi > your network > Network profile type).
  - Guest networks and some public Wi-Fi block devices from seeing each other.
    A phone hotspot works as a fallback: connect everyone to it.
  - If the join code or address does not work, open "Join code" (left column) and try
    the other addresses listed under it. When you find the one that works,
    put it in config.json, for example "joinAddress": "192.168.1.47", and
    restart. To find your Wi-Fi address yourself: Settings > Network >
    Wi-Fi > your network > IPv4 address.
  - If Windows never asked about the firewall, search for "Allow an app
    through Windows Firewall" and allow Node.js on Private networks.

Ask, the NPC generator, and player questions: using an Anthropic API key
  This is the recommended setup. It is fast, it is billed per use (the
  Claude Console shows current prices), and it lets players send rules
  questions from their own devices.

  1. Create an API key in the Claude Console: https://platform.claude.com
     Add a small amount of credit. If the Console offers a monthly spending
     limit, set one.
  2. Open config.json in this folder with Notepad and paste the key between
     the quotes after "anthropicApiKey". Leave "useClaudeCode" as false and
     "localModel" empty.
  3. Optional: to use another model, add a line inside the braces, such as
         "claudeModel": "claude-haiku-5-5",
     Without it the server uses claude-sonnet-5-5. The Claude Console lists
     the current model names.
  4. Start the server with start.bat. The black window says
     "AI features: on, using your API key".

  Keep config.json private. Anyone who has the key can spend your credit.
  The key is only ever used by this computer; it is never sent to players.

  Player questions
  - Players tap Ask in their view. The question goes to your GM screen,
    which answers it from YOUR rulebook PDF, so load the PDF first under
    Campaign, then Campaign file.
  - Answers use only the player-facing chapters (up to page 314), the
    player's own character, and the scene's traits. NPC stat blocks, your
    notes, and the Gamemaster chapters are never included.
  - Each question shows as a note on your scene ("Name asked: ...") so you
    can see what was asked.
  - Each player can ask once every 15 seconds.
  - To switch player questions off, open Ask on your screen and untick
    "Let players send rules questions from their devices".
  - It only works while your GM screen is open in your browser.

Alternative: using your own Claude account through Claude Code
  If your Claude plan includes Claude Code, the server can send these two
  features through it, signed in as you. It is faster and more accurate than
  a model running on the tablet. It counts against your plan's usage, and it
  needs an internet connection. Only the GM's computer uses it; players
  cannot reach it.

  1. Install Claude Code for Windows. Instructions: https://code.claude.com
  2. Open a Command Prompt, type  claude  and sign in with your Claude
     account when it asks. Then close that window.
  3. Open config.json in this folder with Notepad and change the first
     setting to:    "useClaudeCode": true,
  4. Start the server with start.bat. The black window says
     "AI features: on, using Claude Code with your Claude account".

  With Claude Code, player questions don't go out by themselves: they wait
  under "Waiting for you" in Ask until you press Answer.

  If a question fails, the black window shows the reason. "Could not be
  started" means Windows cannot find the claude command: reinstall Claude
  Code or put its full path in config.json as "claudeCommand".

Alternative: using a model on this computer
  These two features need an AI model. You can run one on this computer, so
  nothing leaves it and nothing is billed. Everything else works without it.

  1. Install Ollama from https://ollama.com (free). It runs in the background.
  2. Download a model. Open a Command Prompt and type, for example:
         ollama pull gpt-oss:20b
     That one is about 14 GB. Model names change often: check the Ollama
     library for what is current. With 32 GB of memory, stay at or under
     about 18 GB so Windows, your browser, and the PDFs still have room.
  3. Open config.json in this folder with Notepad and put the model's name
     between the quotes after "localModel", for example:
         "localModel": "gpt-oss:20b",
  4. Start the server with start.bat as usual. The black window says
     "AI features: on, using local model ...".

  What to expect
  - The first question after starting is slow while the model loads.
  - Answers take from several seconds to a minute. Plug the tablet in.
  - A local model makes more mistakes than a large hosted one. Answers list
    the pages and entries they used so you can check them.
  - If answers stop mid-sentence or ignore the rules text, the model's
    context window is too small. This server asks Ollama for 16384 tokens
    ("localContext" in config.json). Raise it if you have memory to spare.

  Using LM Studio or llama.cpp instead of Ollama
  - Start its local server and set "localUrl" to its address ending in /v1,
    for example "http://127.0.0.1:1234/v1", and "localModel" to the model
    name it shows. Set the context length in that program, to 16000 or more.

Changing the port
      set PORT=9000
      node server.js
