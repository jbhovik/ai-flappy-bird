# Flappy Bird (browser)

Single-page game served as static files. Gameplay runs on a fixed logical canvas (`400×600`); drawing uses device pixel ratio scaling for sharp output.

## Features

- **Controls**: Space, click, or tap to flap; first flap from the menu starts a new run (or use **Start**).
- **Persistence**: Saves use `localStorage` under the key `flappyBird_v1`. Stored data includes the **high score** and an optional **in-progress game** (bird, pipes, score, spawn accumulator, PRNG state) so runs can be resumed after reload.
- **Menu**: **Continue** appears when a saved in-progress game exists; **New game** clears that save (high score kept). **Save game** (in the toolbar while playing, or on the pause overlay) writes the current run and opens the pause screen.

## Save / load flow

```mermaid
flowchart LR
  playing[Playing]
  saveAction[Save game]
  storage[localStorage JSON]
  menu[Main menu]
  continue[Continue]
  playing --> saveAction
  saveAction --> storage
  menu --> continue
  continue --> storage
  storage --> playing
```

## Running locally

ES modules require a **local HTTP server** (opening `index.html` as `file://` may block modules). Example:

```bash
cd /path/to/flappy-bird
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Tests

```bash
npm test
```

## Related docs

- [Changelog](changelog.md)
