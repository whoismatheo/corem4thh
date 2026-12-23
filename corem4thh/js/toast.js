const HIDE_AFTER_MS = 3400;
let timer = 0;

export function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("show"), HIDE_AFTER_MS);
}
