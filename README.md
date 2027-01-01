# Before You Send

A browser extension that checks a message you are about to send and shows a light:

- **Green:** go ahead
- **Yellow:** consider rewriting
- **Red:** strongly consider not sending

**Current state:** the light beside Send in Gmail checks the draft 2 seconds after you stop typing, with a Qwen 3.5 model running in Ollama on your own computer. How good its judgement is has not been measured yet. See [the plan](docs/PLAN.md).

## Try it in Chrome

1. Get the code onto your computer:

   ```bash
   git clone -b claude/happy-pasteur-rrjmj5 https://github.com/Divss12/before-you-send.git
   ```

2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `extension` folder inside `before-you-send`.
5. [Allow the extension in Ollama](#allow-the-extension-in-ollama).
6. Refresh Gmail, write a message, and pause for 2 seconds. Click the light to check straight away.

After any code change, click the circular reload arrow on the extension's card in `chrome://extensions`, then refresh Gmail.

## Reading the light

| Light | Meaning |
| --- | --- |
| Grey **?** | Not checked yet, or you are still typing |
| Grey **…** | Checking |
| Green **✓** | Go ahead |
| Yellow **!** | Consider rewriting |
| Red **✕** | Strongly consider not sending |
| Grey **–** "Could not check" | Something failed. Hover over it to see why |

The light never stops you from sending. If you send before it has a colour, that version was not checked. Only text you wrote in this message is checked: quoted replies and your signature are left out.

If the light is in the bottom left corner of the page, the extension could not find the Send button. If there is no light, look for an **Errors** button on the extension's card.

## Allow the extension in Ollama

Ollama refuses browser extensions unless you allow them. This allows only this extension, by its ID.

On a Mac with the Ollama app, run:

```bash
launchctl setenv OLLAMA_ORIGINS "chrome-extension://cabbncmbpflidfdigbiahbgaofcbaieo"
```

Then quit Ollama from its menu bar icon and open it again. macOS forgets this setting when the computer restarts, so repeat both steps after a restart.

For other systems, see the [Ollama FAQ](https://github.com/ollama/ollama/blob/main/docs/faq.mdx#how-do-i-configure-ollama-server).

## Files

| File | Purpose |
| --- | --- |
| `extension/manifest.json` | Tells Chrome the extension's name, which sites it runs on and which files to load |
| `extension/gmail.js` | Finds and reads drafts; everything specific to Gmail's page |
| `extension/content.js` | Shows the light and keeps it up to date |
| `extension/background.js` | Holds the prompt and talks to Ollama |
| `extension/content.css` | How the light looks |

There is nothing to install or build: Chrome runs these files directly.
