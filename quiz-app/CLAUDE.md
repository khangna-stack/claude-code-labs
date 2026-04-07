# CLAUDE.md — Quiz Arena

## Project
Single-page quiz web app. Pure HTML/CSS/JS, no build step, no dependencies.

## Files
- index.html — markup and structure
- style.css — all styling, animations
- script.js — all game logic, state, localStorage

## Coding Conventions
- Vanilla JS only, no frameworks or libraries
- Use `const` by default, `let` only when reassignment is needed
- Single quotes for strings
- State lives in a single `state` object in script.js
- DOM manipulation through IDs and classList — no innerHTML for user-controlled data

## NEVER
- Do not use innerHTML with user-provided strings (XSS risk)
- Do not add npm dependencies — this must open as a plain HTML file
- Do not store personally identifiable info in localStorage

## Testing
Open index.html in a browser. Check the browser console for errors.
