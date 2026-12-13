import {TEST_ORIGIN} from './test-server.mjs';
/** Regressions replay existing gameplay as an anonymous returning player.
 * First-use education cases deliberately use empty storage instead. */
export const returningPlayerStorage={cookies:[],origins:[{origin:TEST_ORIGIN,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]};
