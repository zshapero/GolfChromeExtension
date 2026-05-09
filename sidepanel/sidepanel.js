(function () {
  const $empty = document.getElementById('empty');
  const $product = document.getElementById('product');
  const $name = document.getElementById('clubName');
  const $meta = document.getElementById('clubMeta');
  const $retailer = document.getElementById('retailer');
  const $links = document.getElementById('links');
  const $saved = document.getElementById('saved');
  const $savedEmpty = document.getElementById('savedEmpty');
  const $save = document.getElementById('saveBtn');

  let current = null;

  function showEmpty() {
    current = null;
    $product.classList.add('hidden');
    $empty.classList.remove('hidden');
    renderSaved($savedEmpty);
  }

  function showProduct() {
    $empty.classList.add('hidden');
    $product.classList.remove('hidden');
  }

  function makeTag(text) {
    const s = document.createElement('span');
    s.className = 'tag';
    s.textContent = text;
    return s;
  }

  function clubId(p) {
    return (p.url || '') + '|' + (p.fullName || '');
  }

  function render(payload) {
    if (!payload || !payload.isProductPage || !payload.fullName) {
      showEmpty();
      return;
    }

    current = payload;
    showProduct();

    $name.textContent = payload.fullName;
    $retailer.textContent = payload.retailer ? `From ${payload.retailer}` : '';

    $meta.innerHTML = '';
    if (payload.brand) $meta.appendChild(makeTag(payload.brand));
    if (payload.clubType) $meta.appendChild(makeTag(payload.clubType));

    renderLinks(payload);
    renderSaved($saved);
    refreshSaveButton();
  }

  function renderLinks(payload) {
    const links = window.buildSearchUrls(payload) || [];
    $links.innerHTML = '';

    for (const link of links) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'link-item' + (link.free ? '' : ' locked');

      const copy = document.createElement('span');
      copy.className = 'copy';
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = link.label;
      copy.appendChild(label);
      if (link.description) {
        const d = document.createElement('span');
        d.className = 'desc';
        d.textContent = link.description;
        copy.appendChild(d);
      }
      a.appendChild(copy);

      const arrow = document.createElement('span');
      arrow.className = 'arrow';
      arrow.textContent = link.free ? '›' : 'PRO';
      a.appendChild(arrow);

      if (link.free && link.url) {
        a.href = link.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      } else {
        a.href = '#';
        a.addEventListener('click', (e) => {
          e.preventDefault();
          alert(`${link.label}\n\nThis is a Pro feature — coming soon.`);
        });
      }

      li.appendChild(a);
      $links.appendChild(li);
    }
  }

  async function refreshSaveButton() {
    if (!current) return;
    const { savedClubs = [] } = await chrome.storage.local.get('savedClubs');
    const id = clubId(current);
    const isSaved = savedClubs.some((c) => c.id === id);
    $save.textContent = isSaved ? '✓ Saved' : 'Save for Comparison';
    $save.classList.toggle('saved-state', isSaved);
  }

  async function renderSaved(container) {
    const { savedClubs = [] } = await chrome.storage.local.get('savedClubs');
    container.innerHTML = '';

    if (savedClubs.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-saved';
      li.textContent = 'Nothing saved yet. Use the button above to save a club for later comparison.';
      container.appendChild(li);
      return;
    }

    for (const item of savedClubs) {
      const li = document.createElement('li');
      const wrap = document.createElement('div');
      wrap.className = 'saved-item';

      const nameWrap = document.createElement('div');
      const link = document.createElement('a');
      link.className = 'name-link';
      link.href = item.url || '#';
      if (item.url) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = item.fullName;
      link.appendChild(name);
      nameWrap.appendChild(link);

      if (item.retailer) {
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = item.retailer;
        nameWrap.appendChild(meta);
      }

      const rm = document.createElement('button');
      rm.className = 'remove';
      rm.textContent = '×';
      rm.title = 'Remove from saved';
      rm.addEventListener('click', () => removeSaved(item.id));

      wrap.appendChild(nameWrap);
      wrap.appendChild(rm);
      li.appendChild(wrap);
      container.appendChild(li);
    }
  }

  async function saveCurrent() {
    if (!current || !current.fullName) return;
    const { savedClubs = [] } = await chrome.storage.local.get('savedClubs');
    const id = clubId(current);
    if (savedClubs.some((c) => c.id === id)) {
      // toggle off
      const next = savedClubs.filter((c) => c.id !== id);
      await chrome.storage.local.set({ savedClubs: next });
      return;
    }
    savedClubs.push({
      id,
      fullName: current.fullName,
      brand: current.brand || null,
      model: current.model || null,
      clubType: current.clubType || null,
      retailer: current.retailer || null,
      url: current.url || null,
      savedAt: Date.now()
    });
    await chrome.storage.local.set({ savedClubs });
  }

  async function removeSaved(id) {
    const { savedClubs = [] } = await chrome.storage.local.get('savedClubs');
    const next = savedClubs.filter((c) => c.id !== id);
    await chrome.storage.local.set({ savedClubs: next });
  }

  $save.addEventListener('click', saveCurrent);

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'GOLF_SIDEPANEL_UPDATE') {
      render(msg.payload);
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.savedClubs) return;
    renderSaved(current ? $saved : $savedEmpty);
    refreshSaveButton();
  });

  // Ask the background worker for the current tab's last detection (covers
  // the case where the user opens the side panel after the page already
  // loaded).
  chrome.runtime
    .sendMessage({ type: 'GOLF_REQUEST_CURRENT' })
    .then((resp) => {
      if (resp && resp.payload) render(resp.payload);
      else showEmpty();
    })
    .catch(() => showEmpty());
})();
