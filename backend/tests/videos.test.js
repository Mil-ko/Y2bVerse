const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const { createApp } = require('../src/app');
const VideoIntegrationError = require('../src/modules/videos/video-integration.error');
const { validateYoutubeUrl } = require('../src/modules/videos/video-url.validator');
const { createVideosService } = require('../src/modules/videos/videos.service');
const { createYoutubeService } = require('../src/modules/videos/youtube.service');

const videoId = 'dQw4w9WgXcQ';
const validVideoUrl = `https://www.youtube.com/watch?v=${videoId}`;
const openServers = new Set();

after(async () => {
  await Promise.all([...openServers].map((server) => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  })));
});

function createResponse(payload, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    async json() {
      return payload;
    }
  };
}

function makeVideoModel({ existing = null, createResult } = {}) {
  const calls = { findOne: 0, create: 0 };
  return {
    calls,
    async findOne() {
      calls.findOne += 1;
      return typeof existing === 'function' ? existing(calls.findOne) : existing;
    },
    async create(values) {
      calls.create += 1;
      if (createResult) {
        return createResult(values, calls);
      }
      return { id: 1, ...values };
    }
  };
}

async function requestApp(videosService, payload) {
  const server = createApp({ videosService }).listen(0);
  openServers.add(server);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/videos`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { response, body: await response.json() };
}

test('accepts supported YouTube URL formats and extracts one canonical video ID', () => {
  const urls = [
    validVideoUrl,
    `https://youtu.be/${videoId}`,
    `https://www.youtube.com/shorts/${videoId}`,
    `https://www.youtube.com/embed/${videoId}`
  ];

  for (const url of urls) {
    assert.deepEqual(validateYoutubeUrl(url), {
      valid: true,
      videoId,
      canonicalUrl: validVideoUrl
    });
  }
});

test('rejects malformed, non-YouTube, unsupported, missing-ID, and invalid-ID URLs', () => {
  const inputs = [
    ['not a URL', 'INVALID_URL'],
    ['https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ', 'UNSUPPORTED_URL'],
    ['https://example.com/watch?v=dQw4w9WgXcQ', 'UNSUPPORTED_URL'],
    ['http://www.youtube.com/watch?v=dQw4w9WgXcQ', 'UNSUPPORTED_URL'],
    ['https://www.youtube.com/live/dQw4w9WgXcQ', 'UNSUPPORTED_URL'],
    ['https://youtu.be/', 'MISSING_VIDEO_ID'],
    ['https://www.youtube.com/watch', 'MISSING_VIDEO_ID'],
    ['https://youtu.be/short', 'INVALID_VIDEO_ID']
  ];

  for (const [url, code] of inputs) {
    const result = validateYoutubeUrl(url);
    assert.equal(result.valid, false, url);
    assert.equal(result.error.code, code, url);
  }
  assert.equal(validateYoutubeUrl(null).error.code, 'INVALID_URL');
});

test('requests YouTube videos.list metadata and maps the available fields', async () => {
  let request;
  const youtube = createYoutubeService({
    apiKey: 'test-secret',
    fetchImpl: async (url, options) => {
      request = { url: new URL(url), options };
      return createResponse({
        items: [{
          id: videoId,
          snippet: {
            title: 'Video title',
            description: 'Video description',
            channelTitle: 'Channel title',
            thumbnails: { high: { url: 'https://i.ytimg.com/thumbnail.jpg' } }
          },
          contentDetails: { duration: 'PT3M33S' }
        }]
      });
    }
  });

  assert.deepEqual(await youtube.getVideoMetadata(videoId), {
    youtubeVideoId: videoId,
    title: 'Video title',
    description: 'Video description',
    channelName: 'Channel title',
    duration: 'PT3M33S',
    thumbnailUrl: 'https://i.ytimg.com/thumbnail.jpg'
  });
  assert.equal(request.url.pathname, '/youtube/v3/videos');
  assert.equal(request.url.searchParams.get('part'), 'snippet,contentDetails');
  assert.equal(request.url.searchParams.get('id'), videoId);
  assert.equal(request.url.searchParams.get('key'), 'test-secret');
  assert.equal(request.options.method, 'GET');
});

test('maps unavailable videos, quota errors, invalid keys, and malformed API responses', async (t) => {
  const cases = [
    {
      name: 'video unavailable',
      response: createResponse({ items: [] }),
      code: 'VIDEO_UNAVAILABLE',
      statusCode: 404
    },
    {
      name: 'quota exceeded',
      response: createResponse(
        { error: { errors: [{ reason: 'quotaExceeded' }] } },
        { ok: false, status: 403 }
      ),
      code: 'YOUTUBE_QUOTA_EXCEEDED',
      statusCode: 503
    },
    {
      name: 'invalid API key',
      response: createResponse(
        { error: { errors: [{ reason: 'keyInvalid' }] } },
        { ok: false, status: 403 }
      ),
      code: 'YOUTUBE_API_KEY_INVALID',
      statusCode: 500
    },
    {
      name: 'unexpected response',
      response: createResponse({ items: {} }),
      code: 'YOUTUBE_UNEXPECTED_RESPONSE',
      statusCode: 502
    }
  ];

  for (const item of cases) {
    await t.test(item.name, async () => {
      const youtube = createYoutubeService({
        apiKey: 'test-secret',
        fetchImpl: async () => item.response
      });
      await assert.rejects(youtube.getVideoMetadata(videoId), (error) => {
        assert.equal(error.code, item.code);
        assert.equal(error.statusCode, item.statusCode);
        assert.equal(error.message.includes('test-secret'), false);
        return true;
      });
    });
  }

  await t.test('network failure', async () => {
    const youtube = createYoutubeService({
      apiKey: 'test-secret',
      fetchImpl: async () => {
        throw new Error('network error');
      }
    });
    await assert.rejects(youtube.getVideoMetadata(videoId), {
      code: 'YOUTUBE_API_UNAVAILABLE',
      statusCode: 503
    });
  });

  await t.test('missing API key', async () => {
    const youtube = createYoutubeService({ apiKey: '', fetchImpl: async () => assert.fail() });
    await assert.rejects(youtube.getVideoMetadata(videoId), {
      code: 'YOUTUBE_API_KEY_MISSING',
      statusCode: 500
    });
  });
});

test('returns an existing video without calling YouTube or creating a row', async () => {
  const existing = { id: 7, youtubeVideoId: videoId, title: 'Cached video' };
  const Video = makeVideoModel({ existing });
  let apiCalls = 0;
  const videos = createVideosService({
    Video,
    youtubeService: {
      async getVideoMetadata() {
        apiCalls += 1;
        throw new Error('YouTube should not be called for a cached video');
      }
    }
  });

  const result = await videos.getOrCreateVideo(`https://youtu.be/${videoId}`);
  assert.deepEqual(result, { video: existing, reused: true });
  assert.equal(apiCalls, 0);
  assert.deepEqual(Video.calls, { findOne: 1, create: 0 });
});

test('fetches metadata and saves a new video only after successful retrieval', async () => {
  const Video = makeVideoModel();
  let apiCalls = 0;
  const videos = createVideosService({
    Video,
    youtubeService: {
      async getVideoMetadata(id) {
        apiCalls += 1;
        assert.equal(id, videoId);
        return {
          youtubeVideoId: id,
          title: 'Fetched title',
          description: null,
          channelName: 'Fetched channel',
          duration: 'PT1M',
          thumbnailUrl: null
        };
      }
    }
  });

  const result = await videos.getOrCreateVideo(`https://youtu.be/${videoId}`);
  assert.equal(result.reused, false);
  assert.equal(result.video.title, 'Fetched title');
  assert.equal(result.video.url, validVideoUrl);
  assert.equal(apiCalls, 1);
  assert.deepEqual(Video.calls, { findOne: 1, create: 1 });
});

test('does not save a video if YouTube retrieval fails', async () => {
  const Video = makeVideoModel();
  const videos = createVideosService({
    Video,
    youtubeService: {
      async getVideoMetadata() {
        throw new VideoIntegrationError(
          'YOUTUBE_API_UNAVAILABLE',
          'YouTube metadata is temporarily unavailable.',
          503
        );
      }
    }
  });

  await assert.rejects(videos.getOrCreateVideo(validVideoUrl), {
    code: 'YOUTUBE_API_UNAVAILABLE'
  });
  assert.equal(Video.calls.create, 0);
});

test('reuses the row created by a concurrent request after a unique-key conflict', async () => {
  const concurrentVideo = { id: 9, youtubeVideoId: videoId, title: 'Concurrent insert' };
  const Video = makeVideoModel({
    existing: (findCall) => findCall === 1 ? null : concurrentVideo,
    createResult: async () => {
      const error = new Error('duplicate key');
      error.name = 'SequelizeUniqueConstraintError';
      throw error;
    }
  });
  let apiCalls = 0;
  const videos = createVideosService({
    Video,
    youtubeService: {
      async getVideoMetadata() {
        apiCalls += 1;
        return { youtubeVideoId: videoId, title: 'Fetched title' };
      }
    }
  });

  const result = await videos.getOrCreateVideo(validVideoUrl);
  assert.deepEqual(result, { video: concurrentVideo, reused: true });
  assert.equal(apiCalls, 1);
  assert.deepEqual(Video.calls, { findOne: 2, create: 1 });
});

test('POST /api/videos returns video data and consistent validation errors', async (t) => {
  await t.test('new videos return 201 and do not expose API credentials', async () => {
    const { response, body } = await requestApp({
      async getOrCreateVideo(url) {
        assert.equal(url, validVideoUrl);
        return {
          reused: false,
          video: { id: 1, youtubeVideoId: videoId, title: 'New video' }
        };
      }
    }, { url: validVideoUrl });

    assert.equal(response.status, 201);
    assert.deepEqual(body, {
      data: {
        video: { id: 1, youtubeVideoId: videoId, title: 'New video' },
        reused: false
      }
    });
    assert.equal(JSON.stringify(body).includes('test-secret'), false);
  });

  await t.test('invalid URLs return a structured 400 error', async () => {
    const { response, body } = await requestApp({
      async getOrCreateVideo() {
        throw new VideoIntegrationError('UNSUPPORTED_URL', 'Use a supported HTTPS YouTube URL.', 400);
      }
    }, { url: 'https://not-youtube.example/video' });

    assert.equal(response.status, 400);
    assert.deepEqual(body, {
      error: { code: 'UNSUPPORTED_URL', message: 'Use a supported HTTPS YouTube URL.' }
    });
  });

  await t.test('reused videos return 200', async () => {
    const { response, body } = await requestApp({
      async getOrCreateVideo() {
        return {
          reused: true,
          video: { id: 1, youtubeVideoId: videoId, title: 'Cached video' }
        };
      }
    }, { url: validVideoUrl });

    assert.equal(response.status, 200);
    assert.equal(body.data.reused, true);
  });
});
