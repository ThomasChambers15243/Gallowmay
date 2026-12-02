// Keep both installers available; give the visitor's platform the primary treatment.
if (/Mac/.test(navigator.platform) || /Macintosh/.test(navigator.userAgent)) {
  document.getElementById('windows')?.classList.remove('primary');
  document.getElementById('mac')?.classList.add('primary');
}

// Screenshots remain readable as ordinary figures when JavaScript is unavailable.
function initialiseTabs(list) {
  if (!list) return;
  const tabs = [...list.querySelectorAll('button[aria-controls]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  if (!tabs.length || panels.some(panel => !panel)) return;
  list.hidden = false;
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'horizontal');
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); select(next, true); }
    });
  });
  select(0);
}
initialiseTabs(document.querySelector('.gallery-tabs'));
initialiseTabs(document.querySelector('.library-tabs'));
initialiseTabs(document.querySelector('.source-tabs'));
initialiseTabs(document.querySelector('.thinking-tabs'));
initialiseTabs(document.querySelector('.viewer-controls'));
const tourInstruction = document.querySelector('.tour-instruction');
if (tourInstruction) tourInstruction.hidden = false;

const dialog = document.querySelector('.image-dialog');
if (dialog && typeof dialog.showModal === 'function') {
  let opener;
  const zoomButton = dialog.querySelector('.dialog-zoom');
  const imageArea = dialog.querySelector('.dialog-image');
  function setZoom(zoomed) {
    imageArea.classList.toggle('zoomed', zoomed);
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.textContent = zoomed ? 'Fit to window' : 'Zoom in';
  }
  zoomButton.addEventListener('click', () => setZoom(!imageArea.classList.contains('zoomed')));
  document.querySelectorAll('.expand-image').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const figure = button.closest('figure');
      const image = figure.querySelector('img').cloneNode();
      image.removeAttribute('loading');
      dialog.querySelector('.dialog-image').replaceChildren(image);
      dialog.querySelector('#dialog-caption').textContent = figure.dataset.caption || figure.querySelector('strong')?.textContent || 'Paper viewer';
      const credit = figure.querySelector('.image-credit');
      const dialogCredit = dialog.querySelector('.dialog-credit');
      dialogCredit.replaceChildren(...(credit ? [...credit.childNodes].map(node => node.cloneNode(true)) : []));
      dialogCredit.hidden = !credit;
      opener = button;
      setZoom(false);
      dialog.showModal();
      imageArea.scrollTo(0, 0);
    });
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener?.focus());
}
