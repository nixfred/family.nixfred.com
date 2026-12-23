(() => {
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const sheet = document.createElement("dialog");
  sheet.className = "share-sheet";
  sheet.setAttribute("aria-labelledby", "share-heading");
  sheet.innerHTML = `
    <button type="button" class="dialog-close" aria-label="Close sharing">×</button>
    <p class="eyebrow rust">Share a link</p>
    <h2 id="share-heading"></h2>
    <input type="text" readonly aria-label="Link to share">
    <div class="share-options">
      <button type="button" autofocus>Copy link</button>
      <a class="share-sms">Text</a>
      <a class="share-email">Email</a>
    </div>
    <p role="status" aria-live="polite"></p>`;
  document.body.append(sheet);
  const address = sheet.querySelector("input");
  const status = sheet.querySelector('[role="status"]');
  sheet.querySelector(".dialog-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", event => {
    const box = sheet.getBoundingClientRect();
    if (event.target === sheet && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) sheet.close();
  });
  address.addEventListener("click", () => address.select());
  sheet.querySelector(".share-options button").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.value);
      status.textContent = "Link copied.";
    } catch {
      address.focus();
      address.select();
      status.textContent = "Link selected. Use your device’s Copy command.";
    }
  });

  async function shareLink(button) {
    const url = new URL(canonical);
    url.hash = button.dataset.share;
    const title = button.dataset.title || document.title;
    const data = { title, url: url.href };
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
        await navigator.share(data);
        return;
      }
    } catch (error) {
      if (error.name === "AbortError") return;
    }
    sheet.querySelector("h2").textContent = title;
    address.value = url.href;
    const body = encodeURIComponent(title + "\n" + url.href);
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    sheet.querySelector(".share-sms").href = (ios ? "sms:&body=" : "sms:?body=") + body;
    sheet.querySelector(".share-email").href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + body;
    status.textContent = "";
    sheet.showModal();
  }

  document.querySelectorAll(".record[id], .release[id], .chapter[id], main > section[id]").forEach(item => {
    const heading = item.querySelector("h2,h3");
    if (!heading) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "share-button";
    button.dataset.share = item.id;
    button.dataset.title = heading.textContent.trim();
    if (item.matches(".release")) button.dataset.title = item.querySelector("strong").textContent + " · " + button.dataset.title;
    button.textContent = "Share";
    button.setAttribute("aria-label", "Share " + button.dataset.title);
    const links = item.querySelector(".record-links, .release-links");
    if (item.matches("section")) {
      heading.after(button);
    } else {
      (links || item).append(button);
    }
  });
  document.querySelectorAll("[data-share]").forEach(button =>
    button.addEventListener("click", () => shareLink(button))
  );
})();
