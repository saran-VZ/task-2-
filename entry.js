require("dotenv").config();
const loadEnv = require("./loadEnv");

(async () => {
  await loadEnv();          
  require("./app");        
})();
