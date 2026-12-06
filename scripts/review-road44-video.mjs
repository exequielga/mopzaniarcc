// Preserve one actual-video validation harness for both illustrated operations.
if(!process.argv.some(arg=>arg.startsWith('--dir=')))process.argv.push('--dir=docs/evidencias/road44/final');
await import('./review-airport-video.mjs');
