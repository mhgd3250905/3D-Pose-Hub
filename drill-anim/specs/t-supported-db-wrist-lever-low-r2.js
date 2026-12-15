import source from './t-supported-db-wrist-lever-low.js';
export default {
  ...source, id: 't-supported-db-wrist-lever-low-r2', revisionOf: source.id,
  wristDb: { ...source.wristDb, singleHeadOnly: true },
};
