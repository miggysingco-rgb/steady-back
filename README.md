# Steady: back and core

Short guided back and core sessions that work with no internet. Plain files, no build step, no tracking.

- `app/` is the whole app. Any static host can serve it.
- `server/` is an optional sharing service. It stores one locked record for each pair of phones and can't read it. The address goes in `app/config.js`. With no address the app shares a file instead.
- `tests/` run with `node --test` (`JSDOM=./mini-dom.js` runs them with nothing installed).

To release a change: edit, then raise the version in both `app/config.js` and `app/sw.js`. Entries live in each phone's own storage and no release touches them.

A guide, not a diagnosis. Sources are in the app under More, then The plan and its sources.
- The service takes `APP_ORIGIN` (the address of the app) and `SETUP_CODE` (only someone who has it can open a link) from its host, never from this repository.
