# Mtaa Draft

A Kenyan street-game take on Tapatan with diagonals. All 6 pieces (3 stones vs 3 bottle caps) start on the board; slide them along the lines and line up three to win. A player with no space to move loses. Pure HTML/CSS/JS, no build step, no dependencies.

## Run locally
Open `index.html` in a browser, or serve the folder:

    npx serve .
    # or: python3 -m http.server 8000

## Deploy to Vercel (free)
1. Push this folder to a GitHub repo.
2. Go to vercel.com/new, import the repo.
3. Leave Framework Preset as "Other", with no build command and no output directory, then click Deploy.

(CLI alternative: `npx vercel --prod` inside this folder.)

## Files
- `index.html`: layout, controls, HUD, rules dialog
- `style.css`: terracotta and wood theme, CSS stones and bottle caps
- `audio.js`: Web Audio synthesized sounds
- `ai.js`: board graph, start layout, Normal AI, Hard AI (exact minimax solve)
- `game.js`: state machine, input, animations, saved scores (localStorage key `mtaa.v2`)
