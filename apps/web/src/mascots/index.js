// Film on the first visit, then a friend in the corner. One call per site: startMascots("studio", { film, buddy }).
import { filmWanted, playFilm } from "./film.js";
export { filmWanted };
let started = false, over; const calm = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1200));
/** Resolves when the opening film is out of the way (at once if it does not play): first-visit dialogs wait for it. */
export const filmDone = new Promise((r) => { over = r; });
export function startMascots(site, { film = false, buddy = true } = {}) {
  if (started) return; started = true;
  const show = film && filmWanted(); (show ? playFilm(site) : Promise.resolve()).then(over);
  if (buddy) filmDone.then(() => calm(() => import("./buddy.js").then((b) => { window.hugoBuddy = b.startBuddy(site, { greet: show }); }).catch(() => { /* offline or an old tab after a deploy: no friend, no harm */ })));
}
