(function(){
  const BLOCK_HOSTS = [
    /(^|\.)openai\.com$/i,
    /(^|\.)perplexity\.ai$/i,
    /(^|\.)deepseek\.com$/i
  ];

  const shouldBlock = (url) => {
    try {
      const u = new URL(url, location.href);
      return BLOCK_HOSTS.some(rx => rx.test(u.hostname));
    } catch { return false; }
  };

  // Patch fetch
  const _fetch = window.fetch;
  window.fetch = async function(resource, init){
    const url = typeof resource === 'string' ? resource : resource?.url;
    if (url && shouldBlock(url)) {
      console.warn("GhostPrompt Shield: blocked fetch to", url);
      return new Response("GhostPrompt Shield blocked server call", { status: 451 });
    }
    return _fetch.apply(this, arguments);
  };

  // Patch XHR
  const _open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url){
    if (url && shouldBlock(url)) {
      console.warn("GhostPrompt Shield: blocked XHR to", url);
      try { this.abort(); } catch(e) {}
    }
    return _open.apply(this, arguments);
  };

  // UI overlay
  const banner = document.createElement('div');
  banner.className = 'gpshield-banner';
  banner.innerHTML = `
    <strong>GhostPrompt Shield</strong> active — vendor calls blocked.
    <button id="gpshield-open">Open Local Chat Panel</button>
  `;
  document.documentElement.appendChild(banner);

  banner.querySelector('#gpshield-open').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'openPanel' }, () => {
      window.open(chrome.runtime.getURL('panel/panel.html'), '_blank');
    });
  });

  // Disable common input areas
  const disableInputs = () => {
    document.querySelectorAll('textarea, input[type="text"]').forEach(el => {
      el.disabled = true; el.setAttribute('placeholder','Blocked by GhostPrompt Shield — use the local panel');
      el.style.opacity = "0.6";
    });
  };
  disableInputs();
  const mo = new MutationObserver(disableInputs);
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();