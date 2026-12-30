'use strict';

const { DataTypes, Sequelize } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('videos', {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      youtube_video_id: {
        type: DataTypes.STRING(20),
        allowNull: false
      },
      url: {
        type: DataTypes.STRING(500),
        allowNull: false
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      channel_name: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      duration: {
        type: DataTypes.STRING(30),
        allowNull: true
      },
      thumbnail_url: {
        type: DataTypes.STRING(500),
        allowNull: true
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('videos', ['youtube_video_id'], {
      name: 'videos_youtube_video_id_unique',
      unique: true
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('videos');
  }
};
