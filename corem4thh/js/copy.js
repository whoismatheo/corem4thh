import { translate } from "./i18n/index.js";
import { showToast } from "./toast.js";

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {}
    field.remove();
    return copied;
  }
}

export function initCopyButtons(getLanguage) {
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      const copied = await copyText(value);
      showToast(`${translate(getLanguage(), copied ? "toast.copied" : "toast.manual")}: ${value}`);
    });
  });
}
