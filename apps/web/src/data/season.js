/** Làng Giáng Sinh mở theo mùa: 1/12 tới hết 6/1. Lúc phát triển thì luôn mở. */
export const christmasOpen = (now = new Date()) => Boolean(import.meta.env?.DEV) || now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
