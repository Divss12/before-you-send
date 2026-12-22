// Shows a light beside Send for each open draft. The "site" object comes from
// gmail.js, which manifest.json loads first.
// Nothing leaves the page yet: the text is only counted and shown in a tooltip.

const lights = new Map(); // draft element -> light element

function createLight(draft) {
  const cell = site.findSendCell(draft);
  // Match the cell's own tag, because only a <td> is valid beside a <td>.
  const light = document.createElement(cell?.tagName ?? "div");
  light.className = "bys-light";
  const dot = document.createElement("span");
  dot.className = "bys-dot";
  const label = document.createElement("span");
  label.className = "bys-label";
  light.append(dot, label);

  if (cell) {
    cell.after(light);
  } else {
    // Stay visible, so a change in Gmail's layout is noticed.
    console.warn("Before You Send: could not find Gmail's Send button");
    light.classList.add("bys-corner");
    document.body.append(light);
  }
  return light;
}

function update() {
  for (const [draft, light] of lights) {
    if (!draft.isConnected || !light.isConnected) {
      light.remove();
      lights.delete(draft);
    }
  }

  for (const draft of site.findDrafts()) {
    if (!lights.has(draft)) lights.set(draft, createLight(draft));
    const light = lights.get(draft);
    const text = site.readDraft(draft);
    const count = [...text].length;
    const label = `found ${count} character${count === 1 ? "" : "s"}`;
    // Writing only on change stops the observer below from triggering itself.
    const labelElement = light.querySelector(".bys-label");
    if (labelElement.textContent !== label) labelElement.textContent = label;
    if (light.title !== text) light.title = text;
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
