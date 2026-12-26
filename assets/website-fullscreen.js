(function () {
  const button = document.getElementById('websiteFullscreenBtn');
  const status = document.getElementById('websiteFullscreenStatus');
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const active = () => document.fullscreenElement || document.webkitFullscreenElement;

  function update() {
    const isActive = Boolean(active());
    const label = isActive ? 'Exit fullscreen' : 'Enter fullscreen';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.setAttribute('aria-pressed', String(isActive));
  }

  button.addEventListener('click', async () => {
    if (!request || !exit) {
      status.classList.remove('sr-only');
      status.textContent = 'Fullscreen is not supported by this browser.';
      return;
    }
    try {
      if (active()) await exit.call(document);
      else await request.call(root);
      status.classList.add('sr-only');
      status.textContent = '';
      update();
    } catch (error) {
      console.error('Fullscreen request failed:', error);
      status.classList.remove('sr-only');
      status.textContent = 'Unable to change fullscreen. Check browser permissions and try again.';
    }
  });
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('webkitfullscreenchange', update);
  update();
}());
