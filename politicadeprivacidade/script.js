/* Painel para consultar e alterar a escolha de cookies, compartilhado com o site principal. */
(() => {
  const storageKey = "tornoeagro-cookie-choice";
  const statusEl = document.querySelector("[data-cookie-status]");
  const feedbackEl = document.querySelector("[data-cookie-feedback]");
  const buttons = document.querySelectorAll("[data-cookie-choice]");
  if (!statusEl) return;

  let storageWorks = true;
  const read = () => {
    try { return localStorage.getItem(storageKey); }
    catch (_) { storageWorks = false; return null; }
  };
  const write = (value) => {
    try { localStorage.setItem(storageKey, value); return true; }
    catch (_) { storageWorks = false; return false; }
  };

  function clearGoogleCookies() {
    const pattern = /^(_ga|_gid|_gat|_gcl_|_gac_|__gads|__gpi|FPLC|_dc_gtm_)/;
    const parts = location.hostname.split(".");
    const domains = [""];
    for (let i = 0; i < parts.length - 1; i += 1) {
      const host = parts.slice(i).join(".");
      domains.push(host, `.${host}`);
    }
    document.cookie.split(";").forEach((item) => {
      const name = item.split("=")[0].trim();
      if (!pattern.test(name)) return;
      domains.forEach((domain) => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;${domain ? ` domain=${domain};` : ""}`;
      });
    });
  }

  function render() {
    const choice = read();
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.cookieChoice === choice)));
    if (choice === "accept") {
      statusEl.textContent = "Sua escolha: aceitou. As tags de medição e publicidade são carregadas no site.";
    } else if (choice === "reject") {
      statusEl.textContent = "Sua escolha: recusou. As tags de medição e publicidade permanecem bloqueadas.";
    } else {
      statusEl.textContent = "Você ainda não escolheu. As tags de medição e publicidade estão bloqueadas até o aceite.";
    }
    if (!storageWorks) statusEl.textContent += " O navegador bloqueou o armazenamento local, então não foi possível salvar sua escolha.";
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.cookieChoice;
      const saved = write(choice);
      if (choice === "reject") clearGoogleCookies();
      render();
      if (!saved) {
        feedbackEl.textContent = "Não foi possível salvar a escolha. As tags ficam bloqueadas até um aceite válido.";
      } else if (choice === "accept") {
        feedbackEl.textContent = "Aceite salvo. As tags serão carregadas quando você abrir o site principal.";
      } else {
        feedbackEl.textContent = "Recusa salva. As tags ficam bloqueadas no site; cookies acessíveis foram removidos.";
      }
    });
  });

  window.addEventListener("storage", (event) => { if (event.key === storageKey) render(); });
  if (read() === "reject") clearGoogleCookies();
  render();
})();
