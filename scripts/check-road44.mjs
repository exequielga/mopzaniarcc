// Reuse the real-round driver rather than maintaining a second game harness.
if(!process.argv.some(arg=>arg.startsWith('--mission=')))process.argv.push('--mission=MISSION_ROAD');
if(!process.argv.some(arg=>arg.startsWith('--out=')))process.argv.push('--out=docs/evidencias/road44/runtime');
await import('./check-airport43.mjs');
