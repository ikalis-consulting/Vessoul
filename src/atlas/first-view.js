import {hero} from './home-example';
// The home page's opening. The server sends it in the first HTML, and the engine draws the same words, so nothing jumps.
/** What <main> holds until the engine takes over. */
export const firstView=path=>(path==='/'?`<section class="wall"><div class="in hero">${hero()}</div></section>`:'<section class="open"><div class="in"><p>Opening the atlas…</p></div></section>')+'<noscript><div class="in"><p class="note" style="margin-block:16px">The atlas needs JavaScript to open its books and save rankings. Turn it on, then reload this page.</p></div></noscript>';
