// Server launcher wrapper
const path = require('path');
process.chdir(path.resolve(__dirname));
require('./server/index.cjs');
