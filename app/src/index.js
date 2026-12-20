import api, { route } from '@forge/api';

export const getDeskSummary = async (payload, context) => {
  const projectKey = (payload?.projectKey || 'AVR').toUpperCase();
  console.log('get-desk-summary called', JSON.stringify({ projectKey, accountId: context?.principal?.accountId ?? null }));
  const res = await api.asUser().requestJira(route`/rest/api/3/search/jql?jql=${`project = ${projectKey} AND resolution = Unresolved`}&maxResults=0`);
  const body = await res.json();
  return { projectKey, openReports: body.total ?? null, status: res.status };
};
