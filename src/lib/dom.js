export const $ = (id) => document.getElementById(id);

export const root = document.documentElement;

export const media = (query) => (window.matchMedia ? window.matchMedia(query) : null);
