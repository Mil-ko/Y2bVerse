const express = require('express');
const { createVideosRouter } = require('./modules/videos/videos.routes');
const { createVideosService } = require('./modules/videos/videos.service');

function createApp({ videosService } = {}) {
  const app = express();

  app.use(express.json({ limit: '16kb' }));

  if (!videosService) {
    const Video = require('./modules/videos/video.model');
    const { createYoutubeService } = require('./modules/videos/youtube.service');
    videosService = createVideosService({
      Video,
      youtubeService: createYoutubeService()
    });
  }

  app.use('/api/videos', createVideosRouter(videosService));
  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return res.status(400).json({
        error: { code: 'INVALID_JSON', message: 'The request body must be valid JSON.' }
      });
    }

    if (typeof error.statusCode === 'number' && typeof error.code === 'string') {
      return res.status(error.statusCode).json({
        error: { code: error.code, message: error.message }
      });
    }

    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' }
    });
  });

  return app;
}

module.exports = { createApp };