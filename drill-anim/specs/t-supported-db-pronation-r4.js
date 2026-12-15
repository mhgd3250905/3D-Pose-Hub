import source from './t-supported-db-pronation-r3.js';
export default {
  ...source, id: 't-supported-db-pronation-r4', revisionOf: source.id,
  wristDb: { ...source.wristDb, singleHeadOnly: true },
};
