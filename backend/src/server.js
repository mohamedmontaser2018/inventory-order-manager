const app = require("./app");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Inventory & Order Manager API listening on port ${PORT}`);
});
