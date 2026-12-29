// ============================================================
// LANDMARK ENGINEERING INSPECTOR DRAWER (Tabs, Schemas, Links)
// ============================================================

export function createInspectorDrawer({ onOpenChange }) {
  const studioDrawer = document.getElementById('studioDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerKicker = document.getElementById('drawerKicker');
  const drawerBody = document.getElementById('drawerBody');

  let open = false;
  let currentLandmark = null;

  function openLandmark(lm) {
    currentLandmark = lm;
    open = true;
    drawerKicker.textContent = lm.kicker;

    const chipsHtml = (lm.tech || []).map((t) => `<span class="tech-chip">${t}</span>`).join('');
    const tabs = lm.tabs || [];
    const tabsHtml = tabs.length
      ? `
        <div class="arch-tabs" role="tablist">
          ${tabs
            .map(
              (tab, idx) =>
                `<button type="button" class="arch-tab ${idx === 0 ? 'is-active' : ''}" data-tab-idx="${idx}">${tab.label}</button>`
            )
            .join('')}
        </div>
        <pre class="arch-panel" id="archPanel" style="white-space:pre-wrap;overflow-x:auto;">${tabs[0].code}</pre>
      `
      : '';

    const cardsHtml = (lm.cards || [])
      .map(
        (c) => `
        <div class="drawer-card ${c.dark ? 'is-dark' : ''}">
          <strong>${c.title}</strong>
          <p>${c.desc}</p>
        </div>`
      )
      .join('');

    const linksHtml = (lm.links || [])
      .map(
        (l) => `
        <a href="${l.href}" target="_blank" rel="noopener" class="drawer-btn ${l.primary ? 'drawer-btn-primary' : 'drawer-btn-ghost'}">${l.label}</a>`
      )
      .join('');

    const words = lm.title.split(' ');
    const lastWord = words.pop();
    const styledTitle = words.length ? `${words.join(' ')} <em>${lastWord}</em>` : lm.title;

    drawerBody.innerHTML = `
      <h2>${styledTitle}</h2>
      <p class="drawer-lead">${lm.lead}</p>
      <div class="tech-chips">${chipsHtml}</div>
      ${tabsHtml}
      ${cardsHtml ? `<div class="drawer-list">${cardsHtml}</div>` : ''}
      <div class="drawer-actions">${linksHtml}</div>
    `;

    // Wire interactive architecture / schema tabs
    const panel = document.getElementById('archPanel');
    drawerBody.querySelectorAll('.arch-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tabIdx);
        drawerBody.querySelectorAll('.arch-tab').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (panel && tabs[idx]) panel.innerHTML = tabs[idx].code;
      });
    });

    studioDrawer.classList.add('is-open');
    studioDrawer.setAttribute('aria-hidden', 'false');
    drawerBackdrop.classList.add('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
    onOpenChange(true, lm);
  }

  function close() {
    if (!open) return;
    open = false;
    currentLandmark = null;
    studioDrawer.classList.remove('is-open');
    studioDrawer.setAttribute('aria-hidden', 'true');
    drawerBackdrop.classList.remove('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
    onOpenChange(false, null);
  }

  document.getElementById('drawerClose').addEventListener('click', close);
  drawerBackdrop.addEventListener('click', close);

  return {
    openLandmark,
    close,
    isOpen: () => open,
    getCurrentLandmark: () => currentLandmark,
  };
}
