import Groq from 'groq-sdk';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';
import { OpenRouter } from '@openrouter/sdk';
import { SettingsModel } from '../database/models.js';

// --- Strategy Definitions ---

class Strategy {
  constructor(apiKey, settings) {
    this.apiKey = apiKey;
    this.settings = settings;
  }
  async generateSummary(prompt, model) { throw new Error('Not implemented'); }
  async generateReply(prompt, model) { throw new Error('Not implemented'); }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) { throw new Error('Not implemented'); }
  async testConnection(model) { throw new Error('Not implemented'); }
}

class OpenAIStrategy extends Strategy {
  constructor(apiKey, settings, baseURL) {
    super(apiKey, settings);
    this.client = new OpenAI({ apiKey: apiKey || 'empty', baseURL: baseURL || undefined });
  }
  async generateSummary(prompt, model) {
    const res = await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 500 });
    return res.choices[0].message.content;
  }
  async generateReply(prompt, model) {
    const res = await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 1000 });
    return res.choices[0].message.content;
  }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) {
    const res = await this.client.chat.completions.create({ model, messages, max_tokens: 1000 });
    return res.choices[0].message.content;
  }
  async testConnection(model) {
    await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: 'Hello' }], max_tokens: 10 });
    return true;
  }
}

class GroqStrategy extends Strategy {
  constructor(apiKey, settings) {
    super(apiKey, settings);
    this.client = new Groq({ apiKey });
  }
  async generateSummary(prompt, model) {
    const res = await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 500 });
    return res.choices[0].message.content;
  }
  async generateReply(prompt, model) {
    const res = await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 1000 });
    return res.choices[0].message.content;
  }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) {
    const res = await this.client.chat.completions.create({ model, messages, max_tokens: 1000 });
    return res.choices[0].message.content;
  }
  async testConnection(model) {
    await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: 'Hello' }], max_tokens: 10 });
    return true;
  }
}

class GeminiStrategy extends Strategy {
  constructor(apiKey, settings) {
    super(apiKey, settings);
    this.client = new GoogleGenerativeAI(apiKey);
  }
  async generateSummary(prompt, model) {
    const res = await this.client.getGenerativeModel({ model }).generateContent(prompt);
    return res.response.text();
  }
  async generateReply(prompt, model) {
    const res = await this.client.getGenerativeModel({ model }).generateContent(prompt);
    return res.response.text();
  }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) {
    const res = await this.client.getGenerativeModel({ model }).generateContent({
      contents: [{ role: 'user', parts: [{ text: combinedPrompt }] }]
    });
    return res.response.text();
  }
  async testConnection(model) {
    await this.client.getGenerativeModel({ model }).generateContent('Hello');
    return true;
  }
}

class AnthropicStrategy extends Strategy {
  constructor(apiKey, settings) {
    super(apiKey, settings);
    this.client = new Anthropic({ apiKey });
  }
  async generateSummary(prompt, model) {
    const res = await this.client.messages.create({ model, max_tokens: 500, messages: [{ role: 'user', content: prompt }] });
    return res.content[0].text;
  }
  async generateReply(prompt, model) {
    const res = await this.client.messages.create({ model, max_tokens: 1000, messages: [{ role: 'user', content: prompt }] });
    return res.content[0].text;
  }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) {
    const res = await this.client.messages.create({
      model, system: systemInstructions, max_tokens: 1000,
      messages: [{ role: 'user', content: combinedPrompt.split('User Message:\n')[1] || combinedPrompt }]
    });
    return res.content[0].text;
  }
  async testConnection(model) {
    await this.client.messages.create({ model, max_tokens: 10, messages: [{ role: 'user', content: 'Hello' }] });
    return true;
  }
}

class OpenRouterStrategy extends Strategy {
  constructor(apiKey, settings) {
    super(apiKey, settings);
    this.client = new OpenRouter({ apiKey });
  }
  async generateSummary(prompt, model) {
    const res = await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 500 });
    return res.choices[0].message.content;
  }
  async generateReply(prompt, model) {
    const res = await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 1000 });
    return res.choices[0].message.content;
  }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) {
    const res = await this.client.chat.completions.create({ model, messages, max_tokens: 1000 });
    return res.choices[0].message.content;
  }
  async testConnection(model) {
    await this.client.chat.completions.create({ model, messages: [{ role: 'user', content: 'Hello' }], max_tokens: 10 });
    return true;
  }
}

class OllamaStrategy extends Strategy {
  constructor(apiKey, settings) {
    super(apiKey, settings);
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  }
  async generateSummary(prompt, model) {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false })
    });
    const data = await res.json();
    return data.response;
  }
  async generateReply(prompt, model) {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false })
    });
    const data = await res.json();
    return data.response;
  }
  async generateChatResponse(messages, systemInstructions, combinedPrompt, model) {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: combinedPrompt }], stream: false })
    });
    const data = await res.json();
    return data.message.content;
  }
  async testConnection(model) {
    const res = await fetch(`${this.baseUrl}/api/tags`);
    return res.ok;
  }
}


class AIProvider {
  constructor() {
    this.strategy = null;
    this.providerName = null;
    this.apiKey = null;
  }

  async getStrategy() {
    const settings = await SettingsModel.get();
    const currentProviderName = settings.ai_provider || 'openai';
    const currentApiKey = settings.ai_api_key;
    const currentEndpoint = settings.custom_ai_endpoint || '';

    // Check if we can reuse the cached strategy
    if (this.strategy && this.providerName === currentProviderName && this.apiKey === currentApiKey && this.endpoint === currentEndpoint) {
        return this.strategy;
    }
    
    this.providerName = currentProviderName;
    this.apiKey = currentApiKey;
    this.endpoint = currentEndpoint;

    switch (this.providerName) {
      case 'openai':
        this.strategy = new OpenAIStrategy(this.apiKey, settings);
        break;
      case 'groq':
        this.strategy = new GroqStrategy(this.apiKey, settings);
        break;
      case 'gemini':
        this.strategy = new GeminiStrategy(this.apiKey, settings);
        break;
      case 'anthropic':
        this.strategy = new AnthropicStrategy(this.apiKey, settings);
        break;
      case 'openrouter':
        this.strategy = new OpenRouterStrategy(this.apiKey, settings);
        break;
      case 'custom':
        let customEndpoint = settings.custom_ai_endpoint || '';
        if (customEndpoint.endsWith('/')) customEndpoint = customEndpoint.slice(0, -1);
        if (customEndpoint.endsWith('/chat/completions')) customEndpoint = customEndpoint.replace(/\/chat\/completions$/, '');
        if ((customEndpoint.includes(':11434') || customEndpoint.includes(':1234')) && !customEndpoint.endsWith('/v1') && !customEndpoint.endsWith('/api')) {
          customEndpoint += '/v1';
        }
        this.strategy = new OpenAIStrategy(this.apiKey, settings, customEndpoint);
        break;
      case 'ollama':
        this.strategy = new OllamaStrategy(this.apiKey, settings);
        break;
      default:
        throw new Error(`Unsupported AI provider: ${this.providerName}`);
    }
    return this.strategy;
  }

  async generateSummary(emailContent, systemInstructions) {
    try {
      const settings = await SettingsModel.get();
      const strategy = await this.getStrategy();
      const model = settings.ai_model || this.getDefaultModel();
      const prompt = `${systemInstructions}\n\nSummarize this email:\n\n${emailContent}`;
      const output = await strategy.generateSummary(prompt, model);
      return this.cleanResponse(output);
    } catch (error) {
      console.error('AI summary error:', error.message);
      if (this.providerName === 'custom' && error.status === 404) {
        throw new Error(`Custom AI Endpoint 404 Error: The '/chat/completions' route was not found on your server. \nSolution: Make sure your Custom Endpoint URL ends with '/v1' (e.g., http://localhost:11434/v1 for Ollama) and that the model name is correct.`);
      }
      throw error;
    }
  }

  // Removes thinking blocks like <think>...</think> often outputted by models like DeepSeek
  cleanResponse(text) {
    if (!text) return '';
    return text.replace(/<think>[\s\S]*?<\/think>\n?/gi, '').trim();
  }

  async generateReply(emailContent, systemInstructions, template = null) {
    try {
      const settings = await SettingsModel.get();
      const strategy = await this.getStrategy();
      const model = settings.ai_model || this.getDefaultModel();

      let prompt = `${systemInstructions}\n\nGenerate a reply to this email:\n\n${emailContent}`;
      if (template) {
        prompt += `\n\nUse this template/context: ${template}`;
      }

      const output = await strategy.generateReply(prompt, model);
      return this.cleanResponse(output);
    } catch (error) {
      console.error('AI reply generation error:', error.message);
      if (this.providerName === 'custom' && error.status === 404) {
        throw new Error(`Custom AI Endpoint 404 Error: The '/chat/completions' route was not found on your server. \nSolution: Make sure your Custom Endpoint URL ends with '/v1' (e.g., http://localhost:11434/v1 for Ollama) and that the model name is correct.`);
      }
      throw error;
    }
  }

  async generateChatResponse(userMessage, systemInstructions) {
    try {
      const settings = await SettingsModel.get();
      const strategy = await this.getStrategy();
      const model = settings.ai_model || this.getDefaultModel();

      const messages = [
        { role: 'system', content: systemInstructions },
        { role: 'user', content: userMessage }
      ];
      const combinedPrompt = `${systemInstructions}\n\nUser Message:\n${userMessage}`;

      const output = await strategy.generateChatResponse(messages, systemInstructions, combinedPrompt, model);
      return this.cleanResponse(output);
    } catch (error) {
      console.error('AI chat generation error:', error.message);
      if (this.providerName === 'custom' && error.status === 404) {
        throw new Error(`Custom AI Endpoint 404 Error: The '/chat/completions' route was not found on your server. \nSolution: Make sure your Custom Endpoint URL ends with '/v1' (e.g., http://localhost:11434/v1 for Ollama) and that the model name is correct.`);
      }
      throw error;
    }
  }

  getDefaultModel() {
    const models = {
      openai: 'gpt-5.4',
      groq: 'llama-3.3-70b-versatile',
      gemini: 'gemini-3.1-pro',
      anthropic: 'claude-4.6-sonnet',
      openrouter: 'openai/gpt-5.4',
      ollama: 'llama3.2'
    };
    return models[this.providerName || 'openai'] || 'gpt-5.4';
  }

  async testConnection() {
    try {
      const strategy = await this.getStrategy();
      const settings = await SettingsModel.get();
      const model = settings.ai_model || this.getDefaultModel();

      return await strategy.testConnection(model);
    } catch (error) {
      console.error('AI connection test error:', error.message);
      return false;
    }
  }
}

export default new AIProvider();
