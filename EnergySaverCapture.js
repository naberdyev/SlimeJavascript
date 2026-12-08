(() => {
  const media = navigator.mediaDevices;
  if (!media?.getDisplayMedia || !media.setCaptureHandleConfig ||
      !window.MediaStreamTrack?.prototype.getCaptureHandle ||
      window.top !== window || !['http:', 'https:'].includes(location.protocol)) return;

  const handle = crypto.randomUUID();
  media.setCaptureHandleConfig({ handle, permittedOrigins: [location.origin] });

  const options = document.getElementById('TabCaptureOptions');
  const button = document.getElementById('TabCaptureButton');
  const status = document.getElementById('TabCaptureStatus');
  const startLabel = button.textContent;
  const idleStatus = status.textContent;
  let track;
  let pageActive = true;

  function stopCapture() {
    track?.stop();
    track = undefined;
    button.textContent = startLabel;
    status.textContent = idleStatus;
  }

  button.addEventListener('click', async () => {
    if (track) {
      stopCapture();
      return;
    }

    button.disabled = true;
    try {
      // Chromium exempts captured tabs from frame throttling. The capture
      // stream itself can run at 1 FPS and does not need a consumer.
      const stream = await media.getDisplayMedia({
        video: {
          displaySurface: 'browser',
          frameRate: { ideal: 1, max: 1 },
          width: { ideal: 320 },
          height: { ideal: 180 },
        },
        audio: false,
        preferCurrentTab: true,
        surfaceSwitching: 'exclude',
        monitorTypeSurfaces: 'exclude',
      });
      const [videoTrack] = stream.getVideoTracks();
      if (!pageActive || videoTrack?.getCaptureHandle()?.handle !== handle) {
        stream.getTracks().forEach((unselectedTrack) => unselectedTrack.stop());
        status.textContent = 'Choose the Slime Volleyball tab in Chrome’s picker.';
        return;
      }
      if (videoTrack.readyState === 'ended') return;

      track = videoTrack;
      videoTrack.addEventListener('ended', () => {
        if (track === videoTrack) stopCapture();
      }, { once: true });
      videoTrack.addEventListener('capturehandlechange', () => {
        if (track === videoTrack && videoTrack.getCaptureHandle()?.handle !== handle) stopCapture();
      });
      button.textContent = 'Stop tab capture';
      status.textContent = 'Local tab capture is active.';
    } catch {
      status.textContent = 'Tab capture did not start.';
    } finally {
      button.disabled = false;
    }
  });

  window.addEventListener('pagehide', () => {
    pageActive = false;
    stopCapture();
  });
  window.addEventListener('pageshow', () => { pageActive = true; });
  options.hidden = false;
})();
