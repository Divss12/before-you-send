// Everything that depends on how Gmail builds its page lives in this file.
// Gmail's class names are undocumented and can change. These selectors follow
// InboxSDK (https://github.com/InboxSDK/InboxSDK), which tracks those changes.

const COMPOSE = ".aoP";
const DRAFT = ".Ap [g_editable=true]";
const SEND_BUTTON =
  ".IZ .Up div > div[role=button]:not(.Uo):not([aria-haspopup=true])";

// Parts of the draft the user did not write in this message.
const NOT_WRITTEN_NOW =
  ".gmail_quote, .gmail_extra, .gmail_signature, .gmail_signature_prefix";

const BLOCKS = "div, p, li, blockquote, pre, h1, h2, h3, tr";

const BLOCK_EDGE = "\0"; // a character that never appears in a typed message

const site = {
  findDrafts() {
    return [...document.querySelectorAll(DRAFT)];
  },

  // The toolbar cell holding Send, or null if Gmail's layout is not recognised.
  findSendCell(draft) {
    const send = draft.closest(COMPOSE)?.querySelector(SEND_BUTTON);
    return send?.closest(".Up") ?? null;
  },

  readDraft(draft) {
    const copy = draft.cloneNode(true);
    copy.querySelectorAll(NOT_WRITTEN_NOW).forEach((el) => el.remove());
    // Gmail inserts emoji as images, and they matter for tone.
    copy.querySelectorAll("img[data-emoji]").forEach((el) => {
      el.replaceWith(el.dataset.emoji);
    });
    copy.querySelectorAll("br").forEach((el) => el.replaceWith("\n"));
    copy.querySelectorAll(BLOCKS).forEach((el) => {
      el.prepend(BLOCK_EDGE);
      el.append(BLOCK_EDGE);
    });
    return copy.textContent
      .replace(/\0+/g, "\n") // touching edges are one line break
      .replace(/\u00a0/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  },
};
