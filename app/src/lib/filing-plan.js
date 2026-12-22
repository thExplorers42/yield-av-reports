// Which filings an agent may create for a report: the required ones that do not exist yet.

/**
 * @param {{duties:Array, filings?:object, confirmed?:object, candidates?:Array}} analysis
 * @returns {{ids:string[], already:Array<{key:string,filing:string}>, waiting:boolean}}
 *   duty ids to create, filings that already exist, and whether an unconfirmed vehicle could add more
 */
export function filingPlan(analysis) {
  const filings = analysis.filings || {};
  const required = (analysis.duties || []).filter((d) => d.status === 'required');
  return {
    ids: required.filter((d) => !filings[d.id]).map((d) => d.id),
    already: required.filter((d) => filings[d.id]).map((d) => ({ key: filings[d.id].key, filing: d.title })),
    waiting: !analysis.confirmed && Boolean(analysis.candidates?.length),
  };
}
