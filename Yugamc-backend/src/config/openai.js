const OpenAI = require('openai');
const env = require('./env');

const openaiClient = env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: env.OPENAI_API_KEY })
  : null;

if (!openaiClient) {
  console.warn('[OpenAI Warning]: OPENAI_API_KEY is not set. Chatbot will use fallback responses until configured.');
}

module.exports = { openaiClient };
