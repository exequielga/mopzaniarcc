if(!process.argv.some(arg=>arg.startsWith('--dir=')))process.argv.push('--dir=docs/evidencias/water45/final');
await import('./review-airport-video.mjs');
