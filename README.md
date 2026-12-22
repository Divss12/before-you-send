# Before You Send

A browser extension that checks a message you are about to send and shows a light:

- **Green:** go ahead
- **Yellow:** consider rewriting
- **Red:** strongly consider not sending

**Current state:** setup only. The extension shows a grey dot in Gmail. It does not read messages or use an LLM yet. See [the plan](docs/PLAN.md).

## Try it in Chrome

1. Get the code onto your computer:

   ```bash
   git clone -b claude/happy-pasteur-rrjmj5 https://github.com/Divss12/before-you-send.git
   ```

2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `extension` folder inside `before-you-send`.
5. Open or refresh Gmail. A small grey dot appears in the bottom left corner. Hover over it to see its label.

After any code change, click the circular reload arrow on the extension's card in `chrome://extensions`, then refresh Gmail.

If there is no dot, look for an **Errors** button on the extension's card.

## Files

| File | Purpose |
| --- | --- |
| `extension/manifest.json` | Tells Chrome the extension's name, which sites it runs on and which files to load |
| `extension/content.js` | Code that runs inside the Gmail page |
| `extension/content.css` | How the light looks |

There is nothing to install or build: Chrome runs these files directly.
