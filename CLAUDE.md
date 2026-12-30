# Tarot Teacher

An installable web app for learning tarot. Plain HTML, CSS and JavaScript: no build step, no packages, no server, no accounts.

## How we work on this app

The owner isn't a programmer. Use plain English, and follow this for every new feature or change:

1. **Talk it through first.** Say what will change and what it affects, and get a yes to a short design before building (superpowers: brainstorming, then writing-plans).
2. **Build and test on a branch.** There are no automatic tests, so try the change in a browser at phone size (390 px wide), including offline. **Merging to `main` publishes the live app** through GitHub Pages, so ask first.
3. **Walk through what changed,** and update the notes in the same change.

**The notes** live outside this repo, in the owner's main Obsidian vault on their computer: `OneDrive\Documents\Obsidian Vault\Tarot Teacher` in their user folder, starting at `Tarot Teacher.md`. Read them before starting work. With every change, add an entry to `Changes.md` and update the screen or How it works note it affects. Record choices in `Decisions.md` and loose ends in `Open questions.md`. Save designs and plans in `Designs/`, not in `docs/`. Several apps share the vault and some note names repeat, so link with the full path: `[[Tarot Teacher/Decisions|Decisions]]`.

**Can't reach the vault** (a cloud session, for example)? Don't recreate `docs/`. Give the owner the note text at the end, so a chat on their computer can add it.

**This repo is public.** Keep names, private details and unfixed security problems out of it.

## Run it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

| File | What's in it |
|---|---|
| `index.html` | Page shell, top bar and tabs |
| `app.js` | Everything the app does. Screens are the functions in `routes`, chosen by the `#` part of the address |
| `data.js` | Card meanings, suits, numbers and tips; `buildDeck()` makes the 78-card `DECK` |
| `songs.js` | Built-in song pairings |
| `sw.js` | Offline copy and updates |
| `cards/` | Pictures, named by card id: `M0`–`M21`, then `W`, `C`, `S`, `P` with `1`–`10`, `Pa`, `Kn`, `Qu`, `Ki` |

## Easy to get wrong

- **People's notes exist only in their browser** (`localStorage`, keys start with `tarot:`). Never rename or clear these keys, change a card's `id`, or change the format of `notes` without converting what's saved.
- **`cards/`, `icons/` and `fonts/` are cache-first.** When one changes, or any file is added, update `FILES` and bump `CACHE` in `sw.js`.
- **Songs are added once per `SONG_NOTES_VERSION`.** Raising it adds every built-in song missing from someone's notes, including ones they deleted.
- **Draft wording** (`hintDraft`, `revDraft`, spread positions) isn't from the owner's guide. Keep the tag until the owner approves the wording.
- Text people type goes through `esc()` before it's shown.
