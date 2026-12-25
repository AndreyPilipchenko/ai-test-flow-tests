// This copy only reads Azure DevOps and Jira. A test case change goes through a pull request, never from here.
const SEARCH = [/^https:\/\/[^?#]+\/_apis\/wit\/(wiql|workitemsbatch)(\?|$)/, /^https:\/\/[^?#]+\/rest\/api\/3\/search\/jql(\?|$)/, /^https:\/\/xray\.cloud\.getxray\.app\/api\/v2\/authenticate$/];

function isRead(url, {method = 'GET', body} = {}) {
  if (method === 'GET') return true;
  if (method !== 'POST') return false;
  if (url === 'https://xray.cloud.getxray.app/api/v2/graphql') {
    try {const {query} = JSON.parse(body); return /^\s*query\b/.test(query) && !/\bmutation\b/.test(query);} catch {return false;}
  }
  return SEARCH.some(pattern => pattern.test(url));
}

/** Default sender of every tracker client. Tests replace it with a fake server. */
export async function readOnlyFetch(url, init) {
  if (!isRead(String(url), init)) throw Object.assign(new Error('This harness copy only reads trackers; the request was not sent.'), {readOnly: true});
  return fetch(url, init);
}
