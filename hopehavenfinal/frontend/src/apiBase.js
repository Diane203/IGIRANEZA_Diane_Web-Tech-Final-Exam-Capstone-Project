// "localhost" and "127.0.0.1" are different sites to a browser, and the session cookie is not sent
// between them. Call the API on the same host name that the page was opened with.
const { hostname } = window.location;
const apiHost = hostname === '127.0.0.1' ? hostname : 'localhost';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || `http://${apiHost}:8080/api`).replace(/\/$/, '');
