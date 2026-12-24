# Operation Vanguard

Wave-survival shooter for 1 to 4 players. Plain JavaScript and WebGL 2, no packages.

- `node server.js` serves the game and relays co-op messages (uses `PORT`, default 3000).
- Edit the files in `public/`, then run `python3 build.py`. It writes `index.html`, the one-file download and the offline cache version.
- Render: web service, runtime Node, build command `true`, start command `node server.js`, health check `/health`.
