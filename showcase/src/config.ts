/**
 * Owner settings. BOOK_CALL_URL stays empty until the owner gives it (no guessed URL); empty shows "Booking link coming soon".
 */
export const BOOK_CALL_URL = "";

export const asset = (path: string) => `${process.env.BASE_PATH ?? ""}${path}`;
