# Y2BVERSE — YouTube Integration

**Document:** 03 — YouTube Integration  
**Version:** 0.1  
**Status:** Implemented

## 1. Request flow

`POST /api/videos` accepts a JSON body containing a YouTube URL. The
`video-url.validator.js` module accepts only HTTPS URLs on the explicit YouTube
hosts `youtube.com`, `www.youtube.com`, `m.youtube.com`, or `youtu.be`, and
supports watch, short-link, Shorts, and embed URL paths. It validates the video
ID format before the service queries the database.

The videos service first looks up `youtube_video_id` in MySQL. A match is
returned as-is without calling YouTube. On a miss, the YouTube service requests
the `snippet,contentDetails` parts from the YouTube Data API v3
`videos.list` endpoint. Only after valid metadata is returned does the service
create a row. A database unique-key conflict from a concurrent request is
handled by fetching and returning the row that won the insert.

## 2. Configuration

Set `YOUTUBE_API_KEY` in the ignored `backend/.env` file. The variable is
documented in `backend/.env.example`; use the key only on the backend. It is
sent only to Google's API request and is not included in application responses
or error messages. If no key is configured, metadata requests fail explicitly
and no incomplete video row is written.

## 3. Endpoint examples

Request:

```http
POST /api/videos
Content-Type: application/json

{"url":"https://youtu.be/dQw4w9WgXcQ"}
```

New video response (`201 Created`):

```json
{
  "data": {
    "video": {
      "id": 1,
      "youtubeVideoId": "dQw4w9WgXcQ",
      "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "title": "Video title",
      "description": "Video description",
      "channelName": "Channel title",
      "duration": "PT3M33S",
      "thumbnailUrl": "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg"
    },
    "reused": false
  }
}
```

For an existing video, the response uses `200 OK`, returns the stored video, and
sets `"reused": true`. The YouTube API is not called in that case.

Errors use a consistent JSON shape:

```json
{
  "error": {
    "code": "INVALID_VIDEO_ID",
    "message": "The YouTube video ID has an invalid format."
  }
}
```

Invalid/malformed/unsupported URLs return `400`; unavailable videos return
`404`; quota and temporary YouTube API failures return `503`; invalid API
configuration returns `500`; and unexpected YouTube responses return `502`.
Error responses do not include upstream response bodies, API keys, or database
details.

## 4. Validation and tests

From `backend/`, run:

```sh
npm install
npm test
npm run db:test
npm run db:migrate
npm start
```

The test suite covers all four accepted URL forms; invalid, untrusted, missing,
and malformed inputs; metadata parsing; unavailable videos; quota, key, and
network failures; no insert after failed retrieval; reuse without an API call;
and concurrent duplicate inserts. The API tests use an injected fetch
implementation, so they do not require a live API key or consume YouTube quota.

`npm start` starts the Express backend on port `3000` (or `PORT` if configured).
