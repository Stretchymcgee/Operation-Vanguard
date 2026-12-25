# Operation Vanguard

Wave survival, Team deathmatch, Free for all, Capture the flag and Castle wars, with bots. Survival holds 4 players, versus modes hold 12. Plain JavaScript and WebGL 2, no packages.

- `node server.js` serves the game and relays co-op messages (uses `PORT`, default 3000).
- Edit the files in `public/`, then run `python3 build.py`. It writes `index.html`, the one-file download and the offline cache version.
- Render: web service, runtime Node, build command `true`, start command `node server.js`, health check `/health`.

## Orbital strike

Co-op for 1 to 4. Start aboard the Vigilant Dawn, pick weapons, call-ins, a planet and 3 of 15 missions, drop, and exfil within 20 minutes. Call-ins: Call in button, or keys 3 to 7. Tap the radar or press M for the map.

## Sound and radio

All effects are synthesised in public/audio.js. The radio (public/radio.js) plays the MP3 songs in public/ (made with Suno). To add one, put the file there and list it in TRACKS. Players can also add songs from their own device, which are never uploaded.

## Daily challenges

Three a day (easy, medium, hard), picked from the date in public/daily.js. XP is paid on the next end screen.
