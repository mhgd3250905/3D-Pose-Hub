import source from './t-supported-db-wrist-lever-r3.js';
export default {
  ...source, id: 't-supported-db-wrist-lever-r4', revisionOf: source.id,
  wristDb: { ...source.wristDb, singleHeadOnly: true },
};
