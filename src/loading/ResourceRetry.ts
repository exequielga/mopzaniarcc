import type Phaser from 'phaser';

const transient = (status: number) => [408, 500, 502, 503, 504].includes(status);

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, {once:true});
  });
}

export class DownloadError extends Error {
  constructor(path: string, readonly status = 0) {
    super('No se pudo cargar el fotograma: ' + path + (status ? ' (HTTP ' + status + ')' : ''));
  }
}

export async function retryResource<T>(signal: AbortSignal, read: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    try {
      return await read();
    } catch (error) {
      if (signal.aborted || attempt >= 2 || !(error instanceof DownloadError) ||
          (error.status !== 0 && !transient(error.status))) throw error;
      await wait(attempt === 0 ? 350 : 1000, signal);
    }
  }
}

// Phaser 3.90 routes HTTP errors through onLoad, bypassing its network
// retry counter. Reuse the same File and counter, including for atlas children.
export function enableResourceRetry(scene: Phaser.Scene): void {
  const loader = scene.load;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let stopped = false;
  function added(_key:string, _type:string, _loader:Phaser.Loader.LoaderPlugin, file:Phaser.Loader.File) {
    const loaded = file.onLoad;
    const failed = file.onError;
    const initial = file.retryAttempts;
    file.onError = function(xhr, event) {
      if (stopped) return;
      if (!(xhr instanceof XMLHttpRequest) || this.retryAttempts <= 0) return failed.call(this,xhr,event);
      loader.emit('resource-retry',1);
      const timer = setTimeout(() => {
        if (!stopped) loader.emit('resource-retry',-1);
        timers.delete(timer);
        if (!stopped) failed.call(this,xhr,event);
      }, this.retryAttempts === initial ? 350 : 1000);
      timers.add(timer);
    };
    file.onLoad = function(xhr, event) {
      if (stopped) return;
      if (xhr && transient(xhr.status) && this.retryAttempts > 0) return this.onError(xhr,event);
      loaded.call(this,xhr,event);
    };
  }
  loader.on('addfile',added);
  scene.events.once('shutdown',()=>{
    stopped = true;
    loader.off('addfile',added);
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
  });
}
