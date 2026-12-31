if (window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./media-worker.js', {updateViaCache:'none'})
    .catch(() => { /* Ordinary HTTP loading remains available. */ });
}
