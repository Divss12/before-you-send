// Chrome runs this file inside every Gmail page (see "content_scripts" in manifest.json).
// For now it only shows a grey dot, to prove the extension loads.
// It does not read any email text or contact any server.

const light = document.createElement("div");
light.id = "bys-light";
light.title = "Before You Send is loaded (not checking messages yet)";
light.setAttribute("role", "status");
light.setAttribute("aria-label", light.title);
document.body.append(light);
