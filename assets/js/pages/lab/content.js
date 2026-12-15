import { onAccessChanged } from "../../core/access.js";
import { readSiteData, siteDatabase, withSiteFallback } from "../../core/site-data.js";
import { labActivities, mysteryPools } from "../../data/lab/content.js";

const access = new Promise(resolve => onAccessChanged(({ status }) => {
  if (status !== "checking") resolve(status === "user");
}));

async function readActivities() {
  const { db, get, ref } = await siteDatabase();
  return (await get(ref(db, "labActivities"))).val();
}

const [records, settings] = await Promise.all([
  access.then(allowed => allowed ? withSiteFallback(readActivities(), null) : null),
  withSiteFallback(readSiteData("lab"), null)
]);

export { settings };
export const canOpenLab = await access;
export const CASES = labActivities("cases", records).map(({ item }) => item);
export const REVERSE = labActivities("reverse", records).map(({ item }) => item);
export const SPOTS = labActivities("sprint", records).map(({ item }) => item);
export const MYSTERY_POOLS = mysteryPools(records);
