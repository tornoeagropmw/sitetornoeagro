/* Painel de escolha de cookies da Política de Privacidade.
   Usa a mesma chave do site principal; por isso a escolha vale nos dois lugares. */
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

  /* Apaga cookies do Google (GTM / Ads / Analytics) do navegador. */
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
    buttons.forEach((button) => {
      const active = button.dataset.cookieChoice === choice;
      button.setAttribute("aria-pressed", String(active));
    });
    if (choice === "accept") {
      statusEl.textContent = "Situação atual: você ACEITOU. Medição e publicidade (Google Tag Manager e Google Ads) estão ativas no site.";
    } else if (choice === "reject") {
      statusEl.textContent = "Situação atual: você RECUSOU. As tags de medição e publicidade ficam desligadas quando você voltar ao site.";
    } else {
      statusEl.textContent = "Situação atual: você ainda não escolheu. Medição e publicidade (Google Tag Manager e Google Ads) estão ATIVAS por padrão até você recusar.";
    }
    if (!storageWorks) {
      statusEl.textContent += " Seu navegador está bloqueando o armazenamento local, então a escolha não pode ser salva e as tags continuam ativas no site.";
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.cookieChoice;
      if (choice === "reject") clearGoogleCookies();
      const saved = write(choice);
      render();
      if (!saved) {
        feedbackEl.textContent = "Não foi possível salvar sua escolha neste navegador.";
      } else if (choice === "accept") {
        feedbackEl.textContent = "Escolha salva: medição e publicidade ativas no site.";
      } else {
        feedbackEl.textContent = "Escolha salva: cookies do Google apagados e tags desligadas ao voltar ao site.";
      }
    });
  });

  /* Mantém o painel correto se a escolha mudar em outra aba. */
  window.addEventListener("storage", (event) => { if (event.key === storageKey) render(); });

  if (read() === "reject") clearGoogleCookies();
  render();
})();
