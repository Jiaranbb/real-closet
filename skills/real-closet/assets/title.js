// A custom title supplied at build time travels with the file. Later edits
// belong to the current browser and must not rename a different wardrobe.
(() => {
  const closet = document.querySelector(".closet");
  const defaultName = "我的衣柜 2026";
  const preset = closet.dataset.title || defaultName;
  const key = "real-closet:title:" + (closet.dataset.wardrobe || "demo");
  closet.insertAdjacentHTML(
    "afterbegin",
    `
    <h1 class="closet-title" lang="zh-CN">
      <button type="button" title="点击修改">
        <span dir="auto"></span> <small>（点击修改）</small>
      </button>
      <input hidden type="text" dir="auto" aria-label="衣橱标题" enterkeyhint="done" autocomplete="off" />
    </h1>`,
  );
  const heading = closet.querySelector(".closet-title");
  const button = heading.querySelector("button");
  const label = button.querySelector("span");
  const hint = button.querySelector("small");
  const field = heading.querySelector("input");
  field.placeholder = preset;
  function display(value) {
    label.textContent = value;
    hint.hidden = value !== defaultName;
    button.setAttribute("aria-label", value + "，修改标题");
    document.title = value + " · Real Closet";
  }
  let initial;
  try {
    initial = localStorage.getItem(key);
  } catch {
    // Offline files and private tabs can have storage disabled.
  }
  display(initial || preset);
  button.onclick = () => {
    // Keep the frosted plate still while the name is being edited.
    field.style.width = button.getBoundingClientRect().width + "px";
    field.value = label.textContent;
    button.hidden = true;
    field.hidden = false;
    field.focus({ preventScroll: true });
    field.select();
  };
  function finish(save, returnFocus) {
    if (field.hidden) return;
    if (save) {
      const value = field.value.trim() || preset;
      display(value);
      try {
        if (value === preset) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {
        // Keep this edit for the lifetime of the open page.
      }
    }
    field.hidden = true;
    button.hidden = false;
    if (returnFocus) button.focus({ preventScroll: true });
  }
  field.onblur = () => finish(true, false);
  field.onkeydown = (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    finish(event.key === "Enter", true);
  };
})();
