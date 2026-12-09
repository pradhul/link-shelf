/* Captures beforeinstallprompt as early as possible so React UI can defer it. */
(function () {
  if (typeof window === "undefined") return;
  window.__linkShelfDeferredInstall = null;
  window.__linkShelfInstallReady = false;
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    window.__linkShelfDeferredInstall = event;
    window.__linkShelfInstallReady = true;
    window.dispatchEvent(new Event("linkshelf:install-available"));
  });
  window.addEventListener("appinstalled", function () {
    window.__linkShelfDeferredInstall = null;
    window.__linkShelfInstallReady = false;
    window.dispatchEvent(new Event("linkshelf:appinstalled"));
  });
})();
