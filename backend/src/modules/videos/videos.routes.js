const express = require('express');

function createVideosRouter(videosService) {
  const router = express.Router();

  router.post('/', async (req, res, next) => {
    try {
      const result = await videosService.getOrCreateVideo(req.body?.url);
      res
        .status(result.reused ? 200 : 201)
        .json({ data: { video: result.video, reused: result.reused } });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = { createVideosRouter };
