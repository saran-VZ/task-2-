const vault = require("node-vault")({
  apiVersion: "v1",
  endpoint: process.env.VAULT_ADDR,
  token: process.env.VAULT_TOKEN,
});

module.exports = async function loadEnv() {
  const result = await vault.read("env/app");

  const secrets = result.data;

  for (const key in secrets) {
    process.env[key] = secrets[key];
  }

  console.log("Vault env loaded");
};
