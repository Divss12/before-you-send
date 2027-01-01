// Shows a light beside Send for each open draft. The draft is checked after a
// pause in typing, or at once when the light is clicked. The "site" object comes
// from gmail.js, loaded first.

const PAUSE_MS = 2000;

const STATES = {
  idle: { symbol: "?", title: "Check this message" },
  checking: { symbol: "…", title: "Checking" },
  green: { symbol: "✓", title: "Go ahead" },
  yellow: { symbol: "!", title: "Consider rewriting" },
  red: { symbol: "✕", title: "Strongly consider not sending" },
  error: { symbol: "–", title: "Could not check" },
};

const lights = new Map(); // draft element -> { element, button, note, text, timer, port }

function show(light, state, detail) {
  const { symbol, title } = STATES[state];
  light.button.dataset.state = state;
  light.button.textContent = symbol;
  light.button.title = detail ? `${title}: ${detail}` : title;
  light.button.setAttribute("aria-label", light.button.title);
  // The colours speak for themselves. A failure needs words.
  light.note.textContent = state === "error" ? title : "";
}

// Forget any waiting or running check. Closing the port tells background.js to
// stop the model, so outdated checks do not queue up in Ollama.
function cancelCheck(light) {
  clearTimeout(light.timer);
  light.port?.disconnect();
  light.port = null;
}

function check(light) {
  cancelCheck(light);
  if (!light.text) return;
  show(light, "checking");

  let port;
  try {
    port = chrome.runtime.connect();
  } catch {
    show(light, "error", "The extension was updated. Refresh Gmail.");
    return;
  }
  light.port = port;
  const finish = ({ colour, error }) => {
    if (light.port !== port) return; // a newer check has replaced this one
    cancelCheck(light);
    if (colour) show(light, colour);
    else show(light, "error", error);
  };
  port.onMessage.addListener(finish);
  port.onDisconnect.addListener(() => finish({ error: "The check was interrupted." }));
  port.postMessage({ text: light.text });
}

function createLight(draft) {
  const cell = site.findSendCell(draft);
  // Match the cell's own tag, because only a <td> is valid beside a <td>.
  const element = document.createElement(cell?.tagName ?? "div");
  element.className = "bys-light";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "bys-button";
  const note = document.createElement("span");
  note.className = "bys-note";
  note.setAttribute("role", "status");
  element.append(button, note);

  const light = { element, button, note, text: "", timer: null, port: null };
  show(light, "idle");
  button.addEventListener("mousedown", (event) => event.preventDefault()); // keep the cursor in the draft
  button.addEventListener("click", () => {
    update(); // include anything typed in the last moment
    check(light);
  });

  if (cell) {
    cell.after(element);
  } else {
    // Stay visible, so a change in Gmail's layout is noticed.
    console.warn("Before You Send: could not find Gmail's Send button");
    element.classList.add("bys-corner");
    document.body.append(element);
  }
  return light;
}

function update() {
  for (const [draft, light] of lights) {
    if (!draft.isConnected || !light.element.isConnected) {
      cancelCheck(light);
      light.element.remove();
      lights.delete(draft);
    }
  }

  for (const draft of site.findDrafts()) {
    if (!lights.has(draft)) lights.set(draft, createLight(draft));
    const light = lights.get(draft);
    const text = site.readDraft(draft);
    if (text === light.text) continue;
    // An answer only applies to the exact text that was checked.
    light.text = text;
    cancelCheck(light);
    show(light, "idle");
    if (text) light.timer = setTimeout(() => check(light), PAUSE_MS);
  }
}

// Gmail changes its page constantly, so group bursts of changes into one update.
let timer = null;
function scheduleUpdate() {
  timer ??= setTimeout(() => {
    timer = null;
    update();
  }, 200);
}

new MutationObserver(scheduleUpdate).observe(document.body, {
  childList: true,
  characterData: true,
  subtree: true,
});
scheduleUpdate();
