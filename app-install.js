(() => {
  const family = document.body.dataset.qsrApp === 'sisters';
  const name = family ? 'Quiet Sisters Recovery' : 'Quiet Strength Recovery';
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (standalone()) return;
  document.documentElement.dataset.qsrInstallFamily = String(family);
  let installPrompt = window._qsInstallPrompt || null;
  const bar = document.createElement('aside');
  bar.className = 'qsr-install-bar';
  bar.setAttribute('aria-label', 'Install this app');
  bar.innerHTML = '<span>Keep this app on your phone</span><button type="button">Add to Home Screen</button>';
  document.body.prepend(bar);
  const dialog = document.createElement('dialog');
  dialog.className = 'qsr-install-dialog';
  dialog.setAttribute('aria-labelledby', 'qsr-install-title');
  dialog.innerHTML = '<img src="assets/icon-192.png" alt="" width="80" height="80"><p class="qsr-install-eyebrow">Free · Your own pace</p><h2 id="qsr-install-title">Your recovery tools.<br>One tap away.</h2><p id="qsr-install-name"></p><p>Add the app icon to your phone, then open it from your Home Screen or app list. No APK file is needed for this option.</p><button class="qsr-install-primary" id="qsr-install-confirm" type="button">Add to Home Screen</button><div class="qsr-install-steps" id="qsr-install-steps" hidden><h3>Three simple steps</h3><ol id="qsr-install-list"></ol><p>Opening this inside an email or social app? Open this page in Safari on iPhone, or Chrome on Android, to see the installation option.</p></div><p class="qsr-install-status" id="qsr-install-status" role="status" aria-live="polite"></p><button class="qsr-install-secondary" id="qsr-use-app" type="button">Use the app now</button><p class="qsr-install-small">Your phone asks you to confirm. You can also use the app in your browser.</p><details><summary>Already use the Android app?</summary><p>You can keep using it. If you switch to this Home Screen version, restore an encrypted backup from your existing app to bring your writing with you. Keep the passcode used for that backup.</p><a id="qsr-apk-link">Choose the Android APK instead</a></details>';
  document.body.append(dialog);
  dialog.querySelector('#qsr-install-name').textContent = name;
  dialog.querySelector('#qsr-apk-link').href = '/access/' + (family ? 'sisters' : 'strength') + '/android';
  const button = dialog.querySelector('#qsr-install-confirm');
  const steps = dialog.querySelector('#qsr-install-steps');
  const message = dialog.querySelector('#qsr-install-status');
  dialog.querySelector('#qsr-install-list').innerHTML = ios
    ? '<li>Open this page in <strong>Safari</strong> and tap <strong>Share</strong>.</li><li>Choose <strong>Add to Home Screen</strong>. Keep <strong>Open as Web App</strong> on if shown.</li><li>Tap <strong>Add</strong>, then open the QSR icon on your Home Screen.</li>'
    : '<li>Open this page in <strong>Chrome</strong> and tap its <strong>three-dot menu</strong>.</li><li>Choose <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li><li>Confirm <strong>Install</strong> or <strong>Add</strong>, then open your QSR icon.</li>';
  if (ios) { steps.hidden = false; button.hidden = true; }
  const show = () => { if (!dialog.open) dialog.showModal(); };
  bar.querySelector('button').addEventListener('click', show);
  dialog.querySelector('#qsr-use-app').addEventListener('click', () => {
    dialog.close();
    const url = new URL(location.href);
    url.searchParams.delete('install');
    history.replaceState(null, '', url);
  });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event;
    button.disabled = false; button.textContent = 'Add to Home Screen';
  });
  button.addEventListener('click', async () => {
    const prompt = installPrompt || window._qsInstallPrompt;
    if (!prompt) { steps.hidden = false; message.textContent = 'Use your browser menu to add the app icon.'; return; }
    installPrompt = null; window._qsInstallPrompt = null;
    button.disabled = true;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        message.textContent = 'Your phone is finishing installation. You can open the app from its QSR icon once it appears.';
      } else {
        message.textContent = 'No problem. You can use the app now and add the icon another time.';
        button.disabled = false;
      }
    } catch {
      button.disabled = false; steps.hidden = false;
      message.textContent = 'Use the browser-menu steps below to add the app.';
    }
  });
  window.addEventListener('appinstalled', () => {
    bar.hidden = true; button.hidden = true;
    message.textContent = 'App installed. Open your QSR icon from your Home Screen or app list.';
    dialog.querySelector('#qsr-use-app').textContent = 'Continue to the app';
  });
  if (new URLSearchParams(location.search).get('install') === '1') show();
})();
