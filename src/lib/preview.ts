/**
 * Aperçu des brouillons depuis l'admin (boutons « Aperçu » et « Aperçu en direct ») :
 * l'admin ouvre la page avec ?preview=<jeton>. Le jeton désigne un seul contenu
 * (<collection>.<id>.<expiration>.<signature>) ; c'est l'admin qui le vérifie quand le
 * site lui demande le brouillon (GET /api/preview). Le site n'a aucun secret.
 */
export const PREVIEW_TOKEN = /^[a-z-]+\.\d{1,12}\.\d{1,12}\.[\w-]{20,100}$/;

export type PreviewSearch = { preview?: string };

/** validateSearch des routes prévisualisables : ne garde qu'un jeton bien formé. */
export const previewSearch = (search: Record<string, unknown>): PreviewSearch =>
  typeof search["preview"] === "string" && PREVIEW_TOKEN.test(search["preview"])
    ? { preview: search["preview"] }
    : {};

export const asPreview = (value: unknown): string | undefined =>
  typeof value === "string" && PREVIEW_TOKEN.test(value) ? value : undefined;

/** Le jeton désigne-t-il un contenu de cette collection ? */
export const previewOf = (token: string | undefined, ...collections: string[]) =>
  token && collections.some((collection) => token.startsWith(`${collection}.`)) ? token : undefined;
