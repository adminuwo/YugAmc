const { openaiClient } = require('../config/openai');
const env = require('../config/env');
const { getSystemPrompt } = require('../prompts/yugamcConcierge.prompt');

/**
 * Generates an AI response using OpenAI Chat Completions API.
 * Falls back gracefully to curated concierge responses when OPENAI_API_KEY is missing.
 */
const generateResponse = async (message, history = [], contextLines = '') => {
  const systemPrompt = getSystemPrompt(contextLines);

  if (!openaiClient) {
    console.warn('[OpenAI Offline Mode]: OPENAI_API_KEY is missing. Returning concierge fallback.');
    return getConciergeFallback(message);
  }

  // Convert incoming history (supports both Gemini-style { role, parts } and OpenAI-style { role, content })
  const formattedHistory = (Array.isArray(history) ? history : [])
    .map((h) => {
      const text = (h.parts && h.parts[0] && h.parts[0].text) || h.content || '';
      if (!text) return null;
      const role = h.role === 'model' || h.role === 'assistant' ? 'assistant' : 'user';
      return { role, content: String(text) };
    })
    .filter(Boolean);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...formattedHistory,
    { role: 'user', content: String(message) },
  ];

  try {
    const completion = await openaiClient.chat.completions.create({
      model: env.OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      temperature: 0.7,
    });

    const reply = completion.choices && completion.choices[0] && completion.choices[0].message
      ? completion.choices[0].message.content
      : '';

    return reply || getConciergeFallback(message);
  } catch (error) {
    console.error('[OpenAI API Error]:', error.message);
    if (error.status === 401 || (error.message && error.message.toLowerCase().includes('api key'))) {
      console.warn('[OpenAI Offline Mode]: Invalid API key. Returning concierge fallback.');
      return getConciergeFallback(message);
    }
    throw error;
  }
};

const getConciergeFallback = (message = '') => {
  const query = message.toLowerCase();

  if (query.includes('project') || query.includes('current') || query.includes('property') || query.includes('yash') || query.includes('plaza') || query.includes('square')) {
    return `At YUG AMC, we bring you Jabalpur's finest landmark developments designed for elevated living and high-yield commercial value.

### Featured Developments

• **Yash Heights** – Exclusive ultra-luxury residences located in South Civil Lines, offering panoramic city views and bespoke amenities.
• **City Plaza** – High-footfall prime retail and commercial hub at Rampur Chowk.
• **SG Square** – Modern corporate offices and retail spaces strategically situated at Vijay Nagar.

Each project is crafted with top-tier architectural precision and high return-on-investment potential.

Would you like to explore available options or book a site visit?`;
  }

  if (query.includes('book') || query.includes('visit') || query.includes('tour') || query.includes('timing')) {
    return `We would be delighted to arrange a private walkthrough for you. We provide personalized property tours including complimentary pickup and drop-off services across Jabalpur.

### Site Visit Inclusions

• Direct walkthrough of **Yash Heights**, **City Plaza**, or **SG Square**.
• Detailed unit floor plans, price breakdowns, and ROI estimates.
• One-on-one consultation with our senior investment advisors.

You can select a convenient date and time using our 'Book a Site Visit' button right above.

Would you like to explore available options or book a site visit?`;
  }

  if (query.includes('invest') || query.includes('benefit') || query.includes('roi') || query.includes('growth') || query.includes('price') || query.includes('cost')) {
    return `Investing with YUG AMC ensures secured capital appreciation and exceptional rental yields in Jabalpur's highest-growth corridors.

### Why Invest With YUG AMC

• **Prime Locations**: Strategic positioning in South Civil Lines, Rampur Chowk, and Vijay Nagar.
• **High Capital Appreciation**: Consistently outperforming regional commercial and residential benchmarks.
• **Transparent Assurance**: RERA-compliant, clear-title developments with flexible payment structures.

Our advisory team provides detailed cash flow forecasting tailored to your investment goals.

Would you like to explore available options or book a site visit?`;
  }

  if (query.includes('contact') || query.includes('sales') || query.includes('call') || query.includes('office') || query.includes('phone') || query.includes('address')) {
    return `Our sales and advisory team is at your disposal to guide you toward the right property decision.

### Connect With Us

• **Head Office**: SG Square, Rampur Chowk, Jabalpur.
• **Services**: Property consultation, customized floor layouts, and documentation support.
• **Direct Assistance**: Dedicated relationship managers for seamless onboarding.

Feel free to share your requirements or submit your details in the contact form.

Would you like to explore available options or book a site visit?`;
  }

  return `Welcome to YUG AMC, Jabalpur's premier real estate development and asset management group. We specialize in signature residences and prestigious commercial developments.

Our landmark projects include **Yash Heights** in South Civil Lines, **City Plaza** at Rampur Chowk, and **SG Square** in Vijay Nagar.

Would you like to explore available options or book a site visit?`;
};

module.exports = {
  generateResponse
};
