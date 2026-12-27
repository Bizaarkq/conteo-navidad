/** Fired when the gift is opened. detail: { x, y } centre of the gift on screen. */
export const GIFT_OPENED = "gift-opened";

/** Fired when the gift is closed again. detail: { x, y } centre of the gift on screen. */
export const GIFT_CLOSED = "gift-closed";

/** Fired when the music starts or stops. detail: { playing: boolean } */
export const MUSIC_STATE = "music-state";

/** Fired when the device turns out to be slow and the page switches to compact mode. */
export const RENDER_MODE = "render-mode";

/** Fired to rehearse the arrival of the holiday: a short countdown and its celebration. */
export const REHEARSAL = "rehearsal";

/** Fired when the holiday arrives, for real or in a rehearsal, and when a rehearsal ends. detail: { arrived: boolean } */
export const HOLIDAY_ARRIVED = "holiday-arrived";

/** Fired to open the form of the personal dates. detail: the date to change, or `null` for a new one. */
export const EDIT_DATE = "edit-date";

/** Fired to share a personal date. detail: its holiday, as src/lib/custom-dates.js makes it. */
export const SHARE_DATE = "share-date";
