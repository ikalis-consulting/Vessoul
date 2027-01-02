import {hero} from './home-example';
// The home page's opening. The server sends it in the first HTML, and the engine draws the same words, so nothing jumps.
/* Every page carries this. On a slow phone the first screen and the top bar show before its buttons work. This remembers what was pressed, and the engine presses it again once it has taken over. */
const EARLY=`<script>window.__early=[];document.addEventListener('click',window.__tap=function(e){var b=e.target.closest&&e.target.closest('.hero button[data-a],.top button[data-a]');if(b)window.__early.push([b.dataset.a,b.dataset.v||''])})</script>`;
/** What <main> holds until the engine takes over. */
export const firstView=path=>(path==='/'?`<section class="wall"><div class="in hero">${hero()}</div></section>`:'<section class="open"><div class="in"><p class="opening"><span class="bm" aria-hidden="true"></span>Opening the atlas…</p></div></section>')+EARLY+'<noscript><div class="in"><p class="note" style="margin-block:16px">The atlas needs JavaScript to open its books and save rankings. Turn it on, then reload this page.</p></div></noscript>';
