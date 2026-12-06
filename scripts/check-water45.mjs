// One real-round driver; the water ceremony adds assertions, not another game harness.
if(!process.argv.some(arg=>arg.startsWith('--mission=')))process.argv.push('--mission=MISSION_WATER');
if(!process.argv.some(arg=>arg.startsWith('--out=')))process.argv.push('--out=docs/evidencias/water45/runtime');
await import('./check-airport43.mjs');
