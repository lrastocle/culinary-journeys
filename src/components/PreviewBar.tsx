import { useMatches, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Affiché uniquement en aperçu (?preview=… depuis l'admin) : bandeau « brouillon » et,
 * dans l'aperçu en direct de l'admin, rechargement de la page à chaque enregistrement
 * (l'admin envoie « payload-document-event » ; la position de lecture est conservée).
 * Texte en français : il s'adresse aux personnes qui rédigent dans l'admin.
 */
export function PreviewBar() {
  const preview = useRouterState({
    select: (state) => (state.location.search as { preview?: unknown }).preview,
  });
  const loaded = useMatches({
    select: (matches) =>
      matches.some(
        (match) => (match.loaderData as { preview?: boolean } | undefined)?.preview === true,
      ),
  });
  const active = typeof preview === "string";

  useEffect(() => {
    if (!active) return;
    const host = window.parent !== window ? window.parent : window.opener;
    if (!host) return;
    const key = `preview-scroll:${location.pathname}`;
    try {
      const y = sessionStorage.getItem(key);
      if (y !== null) {
        sessionStorage.removeItem(key);
        window.scrollTo(0, Number(y));
      }
    } catch {
      // Stockage indisponible : on recharge sans garder la position.
    }
    const onMessage = (event: MessageEvent) => {
      if (
        event.source !== host ||
        (event.data as { type?: unknown } | null)?.type !== "payload-document-event"
      )
        return;
      try {
        sessionStorage.setItem(key, String(window.scrollY));
      } catch {
        // idem
      }
      location.reload();
    };
    window.addEventListener("message", onMessage);
    // Message vide : il signale seulement à l'admin que la page est prête.
    host.postMessage({ type: "payload-live-preview", ready: true }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, [active]);

  if (!active) return null;
  return (
    <div
      role="status"
      className={`preview-bar fixed inset-x-0 bottom-0 z-50 px-4 py-2 text-center text-xs font-bold uppercase tracking-wider ${
        loaded ? "bg-foreground text-background" : "bg-destructive text-destructive-foreground"
      }`}
    >
      {loaded
        ? "Aperçu — version en cours de rédaction, non visible du public"
        : "Lien d’aperçu expiré ou invalide — version publiée affichée. Rouvrez l’aperçu depuis l’admin."}
    </div>
  );
}
