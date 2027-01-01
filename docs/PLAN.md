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
3. **Connect Ollama (done).** `background.js` contacts Ollama at `http://127.0.0.1:11434` (its address on your own computer) and accepts only `green`, `yellow` or `red`.
4. **Join them (done).** The draft is checked after a pause in typing, or on a click. Editing it afterwards turns the light grey, because the old answer no longer applies.

Version 1 works in real Gmail with Qwen 3.5. How good its judgement is remains unknown, so that comes next.

### Decisions

- **Chrome first.** Edge, Brave and other Chromium-based browsers can run the same extension. Firefox is close but needs small changes. Safari needs extra Apple packaging.
- **Plain JavaScript, no build tools.** Add them when the code needs them.
- **Check automatically, 2 seconds after typing stops.** Typing again cancels the running check. Clicking checks at once. A half-written sentence can get a misleading colour, so the length of the pause may need to change.
- **Never block sending.** The light is advice.
- **Failure is grey, never green.** If Ollama is off or its answer is unusable, the light must not suggest the message is fine.
- **Local models only.** Ollama can also list cloud models. The extension skips them, because they would send drafts off the computer.
- **One-word answers.** Ollama has a [reported bug](https://github.com/ollama/ollama/issues/14645) where Qwen 3.5 ignores a required output format with thinking off, so `background.js` asks for one word and checks it.
- **Fixed extension ID.** The `key` in `manifest.json` keeps the ID the same on every computer, so the Ollama setting can name it.
- **Colour is not the only signal.** Red and green are hard for some people to tell apart, so each state also needs a small symbol and a text label.

### Known risks

- **Ollama refuses browser extensions by default.** Its `OLLAMA_ORIGINS` setting must allow this extension ([Ollama FAQ](https://github.com/ollama/ollama/blob/main/docs/faq.mdx)). Allow this extension's ID only, not `*`, which would let any website use the model.
- **Gmail can change its page.** It offers extensions no official way to find the compose box, so that code stays in `extension/gmail.js`.
- **Small local models may judge tone poorly.** Stage 1 below measures this.
- **A draft alone lacks context.** "Fine." can be friendly or cold depending on what it answers. Version 1 can judge wording, but not reliably what is implied between two people.

## Next steps

The order follows three rules: measure before changing, add context before features that depend on it, and leave the largest privacy cost until last.

### Stage 1: Find out whether the light is right

**1a. Test set.** Write about 30 messages, each with the expected colour, in a file such as `tests/messages.json`. Add a small script that runs them through Ollama using the extension's own prompt.

- Cover direct but fine, friendly, passive-aggressive, sarcastic, accidentally cold, insulting and angry messages.
- Have at least two people choose the colours separately. Where they disagree, keep the message and mark it as ambiguous.
- Include some pairs where the same draft deserves a different colour depending on the message it answers. These are for stage 2.
- Count two mistakes separately: harmful messages shown green, and direct but fine messages not shown green. One overall score would hide both.
- Record the time per check.
- Use invented messages, not real private emails.

**1b. Talk to 3 to 5 neurodivergent adults, at the same time as 1a.** Ask:

- Does a red light help, or does it cause anxiety?
- Is a colour enough, or is a yellow without a reason frustrating?
- Does a light that changes while they write help, or does it distract?
- Is sending the harder part, or understanding what they receive?

**1c. Improve.** Compare prompts, model sizes and the model's thinking mode against the test set. Keep some messages aside and check them only at the end, so the prompt is not fitted to the examples.

**Candidates: decision models.** These pick from fixed options and give a probability for each, without writing text. They could be faster and lighter than Qwen 3.5. Ollama runs them directly from version 0.35.0 ([guide](https://github.com/ollama/ollama/blob/main/docs/capabilities/decision.mdx)), so the extension would only need a different request in `background.js`.

Compare [Laya](https://huggingface.co/convaiinnovations/laya) and Nimble, the model Ollama's guide starts with. Known about Laya:

- Its authors call it "a fast base to specialise, not a zero-shot decision engine" (zero-shot means used without training on your own examples). They publish no results for tone or sarcasm.
- Its Python package has a `fit` feature that learns from labelled examples (this may not carry over to Ollama). Three colours need at least 25, by the package's stated rule, and its authors suggest a few hundred for dependable results. The 30 test messages must not be used for this, or the test proves nothing.
- The main English version reads 512 tokens (pieces of words) including the question, which leaves little room for stage 2.
- No decision model can write a reason, so stage 3 would still need an LLM.
- A search result shows it in Ollama's library, but the page could not be opened to confirm.

Run them on the test set beside Qwen 3.5. Switch if one is as good on both kinds of mistake. Otherwise, a decision model could run first and pass uncertain drafts to Qwen 3.5.

**Move on when** no clearly harmful message is green, direct but fine messages are almost always green, and a check is quick enough to use daily. If no local model manages this, reconsider the approach before building more.

### Stage 2: Add the message being replied to

Send the one email being answered along with the draft. This is the smallest step towards "reading between the lines".

- Use the paired examples from 1a to check that it helps.
- That email was written by someone else, so keep it on the computer and never store it.
- Allow for longer input and slower checks.

### Stage 3: Give a reason, only on request

Keep the light as it is, and show one short sentence when the user asks for it. This follows stage 2 because a reason given without context is more likely to be wrong. Move it earlier if the people in 1b say that a colour alone is not useful.

- Ask for the reason in a second request, so the light stays fast.
- Check reasons by hand: a model can give a convincing reason that is not why it chose the colour.

### Stage 4: Make it comfortable every day

- Make the Ollama permission survive a Mac restart.
- Adjust the typing pause, using the speed from 1a and the answers from 1b.
- Let the user choose the model.

### Stage 5: One chat platform

Choose either WhatsApp Web or Discord, whichever the people in 1b use more. Differences from email to plan for:

- Enter usually sends straight away, so there is little time to click a light. Automatic checking helps, but a 2-second pause may be too long.
- Messages are short and depend on what came before, so this needs stage 2.
- Check the platform's rules on extensions first.

### Stage 6: More browsers

Firefox first. It gives each installation a different extension ID, so the Ollama permission needs another approach there. Safari comes last because of its Apple packaging. Move this earlier if test users do not use Chrome.

### Stage 7: Conversation history and relationship memory

This is last because it has the greatest privacy cost and stages 1 to 3 may show how much of it is needed. Before writing code, decide:

- how the other person gives consent and withdraws it, and what happens when they have not
- what is kept: full messages, or a short summary the user can read and correct
- where it is stored, for how long, and how it is deleted
- which privacy laws apply (get proper advice before releasing it to others)

A step that needs no data about the other person: let the user write their own note, such as "my manager, prefers short messages".

### Open question: how will other people run this?

Installing Ollama and changing its settings is too much for many users. A hosted model would be easier, but drafts would leave the computer. Decide before any public release, not now.
