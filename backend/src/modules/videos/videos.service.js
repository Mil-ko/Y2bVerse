const VideoIntegrationError = require('./video-integration.error');
const { validateYoutubeUrl } = require('./video-url.validator');

function createVideosService({ Video, youtubeService }) {
  if (!Video || !youtubeService?.getVideoMetadata) {
    throw new TypeError('Video model and YouTube metadata service are required.');
  }

  async function getOrCreateVideo(inputUrl) {
    const validation = validateYoutubeUrl(inputUrl);
    if (!validation.valid) {
      throw new VideoIntegrationError(
        validation.error.code,
        validation.error.message,
        400
      );
    }

    const existing = await Video.findOne({
      where: { youtubeVideoId: validation.videoId }
    });
    if (existing) {
      return { video: existing, reused: true };
    }

    const metadata = await youtubeService.getVideoMetadata(validation.videoId);

    try {
      const video = await Video.create({
        ...metadata,
        url: validation.canonicalUrl
      });
      return { video, reused: false };
    } catch (error) {
      if (error.name !== 'SequelizeUniqueConstraintError') {
        throw error;
      }

      const concurrentVideo = await Video.findOne({
        where: { youtubeVideoId: validation.videoId }
      });
      if (!concurrentVideo) {
        throw error;
      }
      return { video: concurrentVideo, reused: true };
    }
  }

  return { getOrCreateVideo };
}

module.exports = { createVideosService };
