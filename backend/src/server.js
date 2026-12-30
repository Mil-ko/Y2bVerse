const { createApp } = require('./app');
const sequelize = require('./config/database');

const port = Number(process.env.PORT || 3000);

async function startServer() {
  await sequelize.authenticate();
  const app = createApp();
  app.listen(port, () => {
    console.log(`Y2BVERSE backend listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start Y2BVERSE backend:', error.message);
  process.exitCode = 1;
});