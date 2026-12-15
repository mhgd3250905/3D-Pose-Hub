import source from './t-supported-db-supination-r3.js';
export default {
  ...source, id: 't-supported-db-supination-r4', revisionOf: source.id,
  wristDb: { ...source.wristDb, singleHeadOnly: true },
};
