const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be'
]);
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

function invalid(code, message) {
  return { valid: false, error: { code, message } };
}

function validateYoutubeUrl(input) {
  if (typeof input !== 'string' || input.trim() === '') {
    return invalid('INVALID_URL', 'A YouTube URL is required.');
  }

  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return invalid('INVALID_URL', 'The URL is malformed.');
  }

  if (
    url.protocol !== 'https:' ||
    !YOUTUBE_HOSTS.has(url.hostname.toLowerCase()) ||
    url.username ||
    url.password ||
    url.port
  ) {
    return invalid('UNSUPPORTED_URL', 'Use a supported HTTPS YouTube URL.');
  }

  let videoId;
  const hostname = url.hostname.toLowerCase();

  if (hostname === 'youtu.be') {
    const pathParts = url.pathname.split('/').filter(Boolean);
    if (pathParts.length !== 1) {
      return invalid('MISSING_VIDEO_ID', 'The URL must contain one video ID.');
    }
    [videoId] = pathParts;
  } else if (url.pathname === '/watch') {
    const ids = url.searchParams.getAll('v');
    if (ids.length === 0 || ids[0] === '') {
      return invalid('MISSING_VIDEO_ID', 'The URL does not contain a video ID.');
    }
    if (ids.length !== 1) {
      return invalid('INVALID_VIDEO_ID', 'The URL contains an ambiguous video ID.');
    }
    [videoId] = ids;
  } else {
    const pathMatch = url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/);
    if (!pathMatch) {
      return invalid('UNSUPPORTED_URL', 'This YouTube URL format is not supported.');
    }
    [, videoId] = pathMatch;
  }

  if (!VIDEO_ID_PATTERN.test(videoId)) {
    return invalid('INVALID_VIDEO_ID', 'The YouTube video ID has an invalid format.');
  }

  return {
    valid: true,
    videoId,
    canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`
  };
}

module.exports = { validateYoutubeUrl };
