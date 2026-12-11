/** Joins a base URL and an asset path with exactly one slash between them. */
export const joinBase = (base, path) =>
  `${(base ?? "").replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

/** Resolves a public asset path against the site's configured base URL. */
export const asset = (path) => joinBase(import.meta.env.BASE_URL, path);
