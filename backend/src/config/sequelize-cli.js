const sequelize = require('./database');

const config = {
  database: sequelize.config.database,
  username: sequelize.config.username,
  password: sequelize.config.password,
  host: sequelize.config.host,
  port: sequelize.config.port,
  dialect: sequelize.getDialect(),
  logging: false
};

module.exports = {
  development: config,
  test: config,
  production: config
};
