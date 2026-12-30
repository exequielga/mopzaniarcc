/** Some automation/embedded engines expose HTML audio but no Web Audio and
 * never finish Phaser's HTML5 preload. Keep the game playable in silent mode;
 * modern browsers with either standard or prefixed Web Audio retain all audio. */
export const gameAudioAvailable=typeof window !== 'undefined' && (typeof window.AudioContext==='function'||typeof(window as Window&{webkitAudioContext?:unknown}).webkitAudioContext==='function');
