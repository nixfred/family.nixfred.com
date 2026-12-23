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
      <button type="button" class="share-native" hidden>Share with your device</button>
      <button type="button" class="share-copy" autofocus>Copy link</button>
      <a class="share-sms">Messages</a>
      <a class="share-email">Email</a>
      <a class="share-x" target="_blank" rel="noopener">X</a>
    </div>
    <p role="status" aria-live="polite"></p>`;
  document.body.append(sheet);
  const address = sheet.querySelector("input");
  const status = sheet.querySelector('[role="status"]');
  const nativeButton = sheet.querySelector(".share-native");
  let current = { title: document.title, url: canonical, text: "" };

  sheet.querySelector(".dialog-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", event => {
    const box = sheet.getBoundingClientRect();
    if (event.target === sheet && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) sheet.close();
  });
  address.addEventListener("click", () => address.select());

  sheet.querySelector(".share-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.value);
      status.textContent = "Copied";
    } catch {
      address.focus();
      address.select();
      status.textContent = "Link selected. Use your device’s Copy command.";
    }
  });

  nativeButton.addEventListener("click", async () => {
    try {
      await navigator.share({ title: current.title, text: current.text, url: current.url });
      sheet.close();
    } catch (error) {
      if (error.name !== "AbortError") status.textContent = "Device sharing is unavailable. Copy the link instead.";
    }
  });

  function shareLink(button) {
    const url = new URL(canonical);
    if (button.dataset.share) url.hash = button.dataset.share;
    const title = button.dataset.title || document.title;
    const text = document.querySelector('meta[name="description"]')?.content || title;
    current = { title, url: url.href, text };

    sheet.querySelector("h2").textContent = title;
    address.value = url.href;
    const body = encodeURIComponent(title + "\n" + url.href);
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    sheet.querySelector(".share-sms").href = (ios ? "sms:&body=" : "sms:?body=") + body;
    sheet.querySelector(".share-email").href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + body;
    sheet.querySelector(".share-x").href = "https://x.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(url.href);
    const nativeData = { title, url: url.href };
    nativeButton.hidden = !(navigator.share && (!navigator.canShare || navigator.canShare(nativeData)));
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
