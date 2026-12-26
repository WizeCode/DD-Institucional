/**
 * AI crawlers named one by one in `robots.txt`, for search and for training.
 * The general rule already lets them in; naming them states it was a choice.
 */
export const aiCrawlers = [
    // OpenAI
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    // Anthropic
    "ClaudeBot",
    "Claude-SearchBot",
    "Claude-User",
    // Perplexity
    "PerplexityBot",
    "Perplexity-User",
    // Gemini. Google Search itself follows the general rule.
    "Google-Extended",
    // Others
    "Applebot-Extended",
    "Amazonbot",
    "meta-externalagent",
    "CCBot",
]
