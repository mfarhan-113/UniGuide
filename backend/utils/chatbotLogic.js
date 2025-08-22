const { HfInference } = require('@huggingface/inference');

class ChatbotLogic {
  constructor(modelId = 'gpt2') {
    this.hf = new HfInference(process.env.HUGGINGFACE_API_KEY);
    this.modelId = modelId;
  }

  async generateResponse(query) {
    try {
      // Use a pre-trained model for text generation
      const response = await this.hf.textGeneration({
        model: this.modelId,
        inputs: query,
        parameters: {
          max_new_tokens: 100,
          temperature: 0.7,
          top_p: 0.9
        }
      });

      // Clean and return the generated text
      return this.cleanResponse(response.generated_text);
    } catch (error) {
      console.error('Chatbot response generation error:', error);
      return this.getFallbackResponse(query);
    }
  }

  cleanResponse(text) {
    // Remove the original query from the generated text
    const cleanedText = text.replace(new RegExp(`^${this.escapeRegExp(query)}`, 'i'), '').trim();
    return cleanedText || "I'm sorry, I couldn't generate a meaningful response.";
  }

  getFallbackResponse(query) {
    const fallbackResponses = [
      "I'm not sure how to respond to that.",
      "Could you rephrase your question?",
      "I'm still learning and can't provide a complete answer right now.",
      "That's an interesting query. Can you provide more context?"
    ];

    return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }

  escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async contextualResponse(query, conversationHistory) {
    // Combine conversation history for more context
    const contextualQuery = conversationHistory.length > 0
      ? `Previous context: ${conversationHistory.map(msg => msg.text).join(' ')}\nCurrent query: ${query}`
      : query;

    return this.generateResponse(contextualQuery);
  }
}

module.exports = ChatbotLogic;