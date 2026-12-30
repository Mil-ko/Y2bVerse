class VideoIntegrationError extends Error {
  constructor(code, message, statusCode) {
    super(message);
    this.name = 'VideoIntegrationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

module.exports = VideoIntegrationError;
