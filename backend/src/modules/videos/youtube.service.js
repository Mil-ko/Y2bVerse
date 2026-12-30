const VideoIntegrationError = require('./video-integration.error');

const API_URL = 'https://www.googleapis.com/youtube/v3/videos';
const QUOTA_REASONS = new Set(['quotaExceeded', 'dailyLimitExceeded']);
const INVALID_KEY_REASONS = new Set(['keyInvalid', 'ipRefererBlocked']);

function getErrorReason(payload) {
  return payload?.error?.errors?.find((item) => typeof item.reason === 'string')?.reason;
}

function createYoutubeService({
  apiKey = process.env.YOUTUBE_API_KEY,
  fetchImpl = globalThis.fetch
} = {}) {
  async function getVideoMetadata(videoId) {
    if (!apiKey) {
      throw new VideoIntegrationError(
        'YOUTUBE_API_KEY_MISSING',
        'YouTube API access is not configured.',
        500
      );
    }

    const requestUrl = new URL(API_URL);
    requestUrl.searchParams.set('part', 'snippet,contentDetails');
    requestUrl.searchParams.set('id', videoId);
    requestUrl.searchParams.set('key', apiKey);

    let response;
    try {
      response = await fetchImpl(requestUrl, { method: 'GET' });
    } catch {
      throw new VideoIntegrationError(
        'YOUTUBE_API_UNAVAILABLE',
        'YouTube metadata is temporarily unavailable.',
        503
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new VideoIntegrationError(
        'YOUTUBE_UNEXPECTED_RESPONSE',
        'YouTube returned an unexpected response.',
        502
      );
    }

    if (!response.ok) {
      const reason = getErrorReason(payload);
      if (QUOTA_REASONS.has(reason)) {
        throw new VideoIntegrationError(
          'YOUTUBE_QUOTA_EXCEEDED',
          'YouTube metadata quota has been exceeded.',
          503
        );
      }
      if (INVALID_KEY_REASONS.has(reason)) {
        throw new VideoIntegrationError(
          'YOUTUBE_API_KEY_INVALID',
          'YouTube API access is not configured correctly.',
          500
        );
      }
      throw new VideoIntegrationError(
        'YOUTUBE_API_UNAVAILABLE',
        'YouTube metadata is temporarily unavailable.',
        503
      );
    }

    if (!Array.isArray(payload?.items)) {
      throw new VideoIntegrationError(
        'YOUTUBE_UNEXPECTED_RESPONSE',
        'YouTube returned an unexpected response.',
        502
      );
    }
    if (payload.items.length === 0) {
      throw new VideoIntegrationError(
        'VIDEO_UNAVAILABLE',
        'The YouTube video was not found or is unavailable.',
        404
      );
    }

    const item = payload.items[0];
    const snippet = item?.snippet;
    if (
      item?.id !== videoId ||
      typeof snippet?.title !== 'string' ||
      snippet.title.length === 0
    ) {
      throw new VideoIntegrationError(
        'YOUTUBE_UNEXPECTED_RESPONSE',
        'YouTube returned an unexpected response.',
        502
      );
    }

    const thumbnails = snippet.thumbnails || {};
    const thumbnail = ['maxres', 'standard', 'high', 'medium', 'default']
      .map((quality) => thumbnails[quality]?.url)
      .find((url) => typeof url === 'string');

    return {
      youtubeVideoId: videoId,
      title: snippet.title,
      description: typeof snippet.description === 'string' ? snippet.description : null,
      channelName: typeof snippet.channelTitle === 'string' ? snippet.channelTitle : null,
      duration: typeof item.contentDetails?.duration === 'string'
        ? item.contentDetails.duration
        : null,
      thumbnailUrl: thumbnail || null
    };
  }

  return { getVideoMetadata };
}

module.exports = { createYoutubeService };
