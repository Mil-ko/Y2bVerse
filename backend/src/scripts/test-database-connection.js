async function testDatabaseConnection() {
  const sequelize = require('../config/database');

  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
  } finally {
    await sequelize.close();
  }
}

testDatabaseConnection().catch((error) => {
  console.error('Database connection failed:', error.message);
  process.exitCode = 1;
});
