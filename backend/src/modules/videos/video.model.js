const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Video = sequelize.define(
  'Video',
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true
    },
    youtubeVideoId: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'youtube_video_id'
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
    channelName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'channel_name'
    },
    duration: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    thumbnailUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'thumbnail_url'
    }
  },
  {
    tableName: 'videos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    indexes: [
      {
        name: 'videos_youtube_video_id_unique',
        unique: true,
        fields: ['youtube_video_id']
      }
    ]
  }
);

module.exports = Video;
