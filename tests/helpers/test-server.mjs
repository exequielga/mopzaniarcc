// One origin for production fixtures, stored browser preferences and child
// acceptance drivers. An explicit port lets other local projects keep running.
export const TEST_PORT=Number(process.env.MOPZANIA_TEST_PORT??4173);
if(!Number.isInteger(TEST_PORT)||TEST_PORT<1024||TEST_PORT>65535)throw new Error('MOPZANIA_TEST_PORT debe ser un puerto entre1024 y65535');
export const TEST_ORIGIN=`http://127.0.0.1:${TEST_PORT}`;
export const TEST_BASE_URL=TEST_ORIGIN+'/mopzania/';
