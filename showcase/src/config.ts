/**
 * Owner settings; empty until the owner gives a URL (no guessed URLs).
 * BOOK_CALL_URL: empty shows "Booking link coming soon". LAUNCH_VIDEO_URL: a Google Drive share link; empty shows "Film coming soon".
 */
export const BOOK_CALL_URL = "";
export const LAUNCH_VIDEO_URL = "https://drive.google.com/file/d/1yGOyB87Wc2rVXdcdbfYxKGhK1pI3nMmP/view?usp=sharing";

export const asset = (path: string) => `${process.env.BASE_PATH ?? ""}${path}`;

/** Drive share link (".../file/d/<id>/view?...") to its embeddable player. */
export const drivePreview = (url: string) => url.replace(/\/(view|edit)(\?.*)?$/, "/preview");
