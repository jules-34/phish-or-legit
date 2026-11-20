# Phish or Legit 🎣

A fast browser game that trains teenagers to spot online scams.

Messages fly in (texts, emails, game chats, DMs). Swipe left for **Scam**, right for **Legit**, with 15 seconds each.
After every answer the red flags are highlighted and a one-line explanation tells you what to look for.
At the end, your "scam radar" shows which tricks fooled you and gives you a personal tip.

- 30 realistic messages: fake delivery fees, fake gift links, password requests, unsafe trades, fake giveaways, money-mule job offers, sextortion openers, and real messages too (staying safe also means trusting real ones).
- Score with speed and streak bonuses, plus a daily challenge that is the same for everyone.
- Keyboard (← →), mouse and touch swipe. Respects "reduced motion".
- 100% client-side: no account, no tracking, nothing leaves the browser.

## Run it

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

then go to http://localhost:8000. Add `?demo` to the URL to watch it play by itself.

## Files

- `index.html` – screens (start, game, results)
- `style.css` – look and animations
- `messages.js` – the message bank and the scam categories with tips
- `game.js` – game logic (deck, timer, scoring, swipe, results, demo mode)

## Built with

HTML, CSS and vanilla JavaScript. Built with the help of Claude Code (AI coding assistant), as declared in the Devpost submission.
