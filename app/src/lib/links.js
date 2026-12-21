// Links between Which Car's pages, shared by the UI and its tests.

/**
 * The desk's Filings page, reached from the same page opened in another service project. JSM lists an app's
 * queue page in every service project, so the page's own address only needs the desk's key in place of this one.
 */
export function deskFilingsHref(location, here, deskKey) {
  const fallback = `/jira/servicedesk/projects/${deskKey}/queues`;
  if (!location || !here) return fallback;
  try {
    const path = new URL(location).pathname;
    const from = `/projects/${here}/`;
    return path.includes(from) ? path.replace(from, `/projects/${deskKey}/`) : fallback;
  } catch {
    return fallback;
  }
}
