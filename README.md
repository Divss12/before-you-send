# Before You Send

A browser extension that checks a message you are about to send and shows a light:

- **Green:** go ahead
- **Yellow:** consider rewriting
- **Red:** strongly consider not sending

**Current state:** the extension finds your draft in Gmail and shows a grey dot with its character count beside Send. Nothing leaves the page, and no LLM is used yet. See [the plan](docs/PLAN.md).

## Try it in Chrome

1. Get the code onto your computer:

   ```bash
   git clone -b claude/happy-pasteur-rrjmj5 https://github.com/Divss12/before-you-send.git
   ```

2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `extension` folder inside `before-you-send`.
5. Refresh Gmail and start a message. A grey dot with "found N characters" appears beside Send. Hover over it to see exactly which text was read. Quoted replies and your signature should not be included.

After any code change, click the circular reload arrow on the extension's card in `chrome://extensions`, then refresh Gmail.

If the dot is in the bottom left corner of the page instead, the extension could not find the Send button. If there is no dot, look for an **Errors** button on the extension's card.

## Files

| File | Purpose |
| --- | --- |
| `extension/manifest.json` | Tells Chrome the extension's name, which sites it runs on and which files to load |
| `extension/gmail.js` | Finds and reads drafts; everything specific to Gmail's page |
| `extension/content.js` | Shows the light and keeps it up to date |
| `extension/content.css` | How the light looks |

There is nothing to install or build: Chrome runs these files directly.
