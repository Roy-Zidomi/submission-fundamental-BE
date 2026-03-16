const app = require("./app");
const { host, port } = require("./config/env");

app.listen(port, host, () => {
  // eslint-disable-next-line no-console
  console.log(`OpenJob API running at http://${host}:${port}`);
});
