# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report them privately through GitHub instead:
**Security** tab → **Report a vulnerability** (private vulnerability reporting).

Include what you found and how to reproduce it. You can expect an acknowledgement within a few days.

## Scope

Goalie trainer is a static web page. It sends nothing anywhere, has no accounts, and stores only its own
settings and best scores in the browser's local storage.

The local server (`serve.mjs`) listens on `127.0.0.1` only and serves only the files of this folder. Ways to
reach it from another computer, or to read files outside the folder, are in scope. Problems in three.js or
in the headset's browser belong with those projects.

## Supported versions

Fixes go to `main`; only the newest version receives them.
