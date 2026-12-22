# Plan

## Version 1

Gmail in Chrome, a local LLM through Ollama, and three possible answers. Only the text being composed is sent to the model: no recipient, subject, quoted reply or history.

```
Gmail page                 Extension background            Your computer
gmail.js                   background.js                   Ollama
content.js        --->                           --->
reads the draft,           holds the prompt,               runs the model
shows the light   <---     checks the answer     <---
```

The page code and the LLM code are separate so that a new website changes only the left part and a new LLM changes only the middle part.

### Steps

1. **Setup (done).** A grey dot appears in Gmail.
2. **Find the draft (done).** Detect Gmail's compose box, read only the new text, and place the light near Send.
3. **Connect Ollama (built, needs checking with the real model).** Add `background.js` and permission to contact `http://127.0.0.1:11434` (Ollama's address on your own computer). Require the answer to be exactly `green`, `yellow` or `red`.
4. **Join them (built, needs checking with the real model).** Clicking the light checks the draft. Editing the draft afterwards turns the light grey, because the old answer no longer applies.
5. **Test the judgement.** Write about 30 example messages with the colour you would expect, and compare models and prompts against them.

### Decisions

- **Chrome first.** Edge, Brave and other Chromium-based browsers can run the same extension. Firefox is close but needs small changes. Safari needs extra Apple packaging.
- **Plain JavaScript, no build tools.** Add them when the code needs them.
- **Click to check at first.** Automatic checking after a typing pause can come once speed is known.
- **Never block sending.** The light is advice.
- **Failure is grey, never green.** If Ollama is off or its answer is unusable, the light must not suggest the message is fine.
- **Local models only.** Ollama can also list cloud models. The extension skips them, because they would send drafts off the computer.
- **One-word answers.** Ollama has a [reported bug](https://github.com/ollama/ollama/issues/14645) where Qwen 3.5 ignores a required output format with thinking off, so `background.js` asks for one word and checks it.
- **Fixed extension ID.** The `key` in `manifest.json` keeps the ID the same on every computer, so the Ollama setting can name it.
- **Colour is not the only signal.** Red and green are hard for some people to tell apart, so each state also needs a small symbol and a text label.

### Known risks

- **Ollama refuses browser extensions by default.** Its `OLLAMA_ORIGINS` setting must allow this extension ([Ollama FAQ](https://github.com/ollama/ollama/blob/main/docs/faq.mdx)). Allow this extension's ID only, not `*`, which would let any website use the model.
- **Gmail can change its page.** It offers extensions no official way to find the compose box, so that code stays in `extension/gmail.js`.
- **Small local models may judge tone poorly.** Step 5 measures this.
- **A draft alone lacks context.** "Fine." can be friendly or cold depending on what it answers. Version 1 can judge wording, but not reliably what is implied between two people.

## Later

| Feature | What to plan for |
| --- | --- |
| Conversation and relationship context | Start with only the message being replied to. Longer memory needs consent from the other person, local storage, and a way to view and delete it. |
| Specific feedback | Keep the light as the default and show a reason only on request. The model's answer can gain an optional `reason` field. |
| More platforms (WhatsApp Web, Discord) | One page-reading file per site, sharing the same background code. |
| More browsers | Firefox next, then Safari. |
| Input from neurodivergent adults | Ask intended users early what helps. A red light could increase anxiety, or push people to mask their natural style. Direct wording alone should not count as a problem. |
