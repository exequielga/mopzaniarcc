// Vector game tokens. All alternatives use the same outline and lighting.
const sheet='<path fill="#fffbdf" d="M12 5h30l10 11v42H12z"/><path fill="#84cff9" d="M42 5v12h10"/>';
const lines='<path d="M21 24h21m-21 8h18m-18 8h12"/>';
const hat='<path fill="#ffbc18" d="M7 34a25 25 0 0 1 50 0l4 3v7H3v-7z"/><path fill="#ffe971" d="M26 27V7h12v20M5 35h54"/>';
const coins='<ellipse fill="#ed9412" cx="32" cy="36" rx="23" ry="24"/><circle fill="#ffd02f" cx="32" cy="29" r="23"/><circle fill="#fff076" cx="32" cy="29" r="16"/><path d="M25 35l14-12m-9-3-7 7m18 4-7 7"/>';
const shapes:Record<string,string>={
 paper:sheet+lines+'<path stroke="#027eaa" d="M20 51q6-14 8-4t12-1"/>',
 seal:sheet+lines+'<path fill="#fa5852" d="M39 43l-5 17 10-4 10 4-5-17"/><circle fill="#ffcf32" cx="44" cy="40" r="11"/>',
 list:sheet+'<path d="M21 24h1m8 0h12m-21 9h1m8 0h12m-21 9h1m8 0h12"/>',
 id:'<rect x="4" y="12" width="56" height="41" rx="6" fill="#def5ff"/><circle cx="19" cy="28" r="7" fill="#ffc38a"/><path fill="#3899d6" d="M9 43q10-19 20 0zM35 26h17M35 35h13"/>',
 photo:'<path fill="#8ddeff" d="M4 10h56v44H4z"/><circle fill="#ffe551" cx="42" cy="23" r="7"/><path fill="#68bb63" d="M4 46l18-21 14 15 9-7 15 13z"/>',
 ball:'<circle fill="#ff9e27" cx="32" cy="32" r="26"/><path d="M6 32h52M32 6v52M15 13q22 19 0 38m34-38Q27 32 49 51"/>',
 ice:'<path fill="#ffb02c" d="M15 26h34L32 60z"/><path fill="#ff8aa4" d="M12 23a20 20 0 1 1 40 0q10 14-9 10-9 9-20 0Q3 37 12 23z"/>',
 helmet:hat,engineer:'<circle fill="#ffbf83" cx="32" cy="37" r="20"/><path d="M24 36v2m16-2v2m-13 6q5 6 10 0"/><g transform="translate(4 -4) scale(.88 .81)">'+hat+'</g>',
 chef:'<path fill="#fff" d="M15 54V35Q-6 16 17 14q15-20 30 0 23 2 2 21v19zM16 44h32M26 44V30m12 14V30"/>',
 music:'<path fill="#b891ff" d="M19 46V15l34-8v36h-5V20l-24 6v20z"/><g fill="#8971ff"><circle cx="15" cy="48" r="9"/><circle cx="44" cy="43" r="9"/></g>',
 tooth:'<path fill="white" d="M32 11Q-3-4 12 35t14 9q6-19 12 0t14-9Q67-4 32 11z"/>',
 tape:'<rect fill="#ffc630" x="5" y="10" width="43" height="40" rx="12"/><circle fill="#fff6bc" cx="26" cy="29" r="11"/><path fill="#fff" d="M25 44h35v11H25zM34 44v6m9-6v6m9-6v6"/>',
 brush:'<path fill="#ff9e36" d="M9 7h46v29H39v20H25V36H9z"/><path fill="#39b2ff" d="M9 7h46v13l-12 5-8-4-8 5-18-5z"/><path d="M9 30h46"/>',
 hammer:'<path fill="#f99532" d="M26 16h12v43H26z"/><path fill="#b5cedd" d="M5 6h34l20 17H5z"/>',
 plan:'<path fill="#329fe6" d="M5 8h54v48H5z"/><path stroke="#fff" d="M14 19h36v26H14zM14 34h22V19m0 15h14"/>',
 coins,pen:sheet+'<path fill="#ffbc24" d="M23 48l4-13L53 9l8 8-26 26z"/><path d="M27 35l8 8"/>',
 folder:'<path fill="#ff9b16" d="M4 52V9h21l8 8h23v35z"/><path fill="#ffda48" d="M4 52l6-27h51l-6 27z"/>',
 water:'<path fill="#70caff" d="M6 7h22v29h27v21H17Q6 57 6 46zM3 7h28v9H3zM48 33h10v27H48z"/>',
 bridge:'<path fill="#90bde8" d="M7 6h50v11H40v30h17v11H7V47h17V17H7z"/>',
 road:'<path fill="#617a92" d="M24 6h16l20 52H4z"/><path stroke="#ffe970" d="M32 15v7m0 8v7m0 9v8"/>',
 airport:'<path fill="#b5c3d2" d="M5 11h54v42H5zM32 11v42M5 32h54"/>'
};
export const ficha=(key:string)=>'<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="#123660" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+shapes[key]+'</svg>';
