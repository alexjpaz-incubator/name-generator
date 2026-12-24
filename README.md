# Name generator

Makes random names the way Docker names containers: an adjective and a notable scientist or engineer,
such as `sleepy_turing`. Each name comes with a line on who the person was.

- Copy a name, save it, go back to earlier ones, or take a dozen at a time. Space makes a new one.
- Options: what goes between the words, a two-digit number, and the same first letter (`bold_bohr`).
- Saved names and options stay in the browser's local storage. Nothing is sent anywhere.

## Run it

A static site with no build step:

```bash
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. `npm install && npm test` runs the tests.

`public/names.js` holds the words and the picking; `app.js` is the page. To add a person, add a
`surname|One sentence about them.` line to `PEOPLE`. The lists are our own, in Docker's style, not a copy.

The fonts come from Google Fonts; without them the page uses system ones.

## Deploy

A merge to `main` deploys it (`.github/workflows/app.yml`).
Cloudflare Access is in front, for the owner only. There is no database or bucket.
