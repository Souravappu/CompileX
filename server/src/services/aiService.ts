import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import axios from 'axios';

// Lazy initialization of AI clients
let openai: OpenAI | null = null;
let gemini: GoogleGenerativeAI | null = null;
let cachedGeminiModel: string | null = null;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getOpenAIClient(): OpenAI | null {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }
  
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  
  return openai;
}

function getGeminiClient(): GoogleGenerativeAI | null {
  if (!process.env.GOOGLE_API_KEY) {
    return null;
  }
  
  if (!gemini) {
    // Force stable v1 API to avoid v1beta model mismatch errors
    try {
      // @ts-ignore - apiVersion is supported in SDK >= 0.21
      gemini = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY, { apiVersion: 'v1' });
    } catch {
      gemini = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    }
  }
  
  return gemini;
}

async function resolveGeminiModelFromAPI(key: string): Promise<string | null> {
  try {
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${encodeURIComponent(key)}`;
    const { data } = await axios.get(url, { timeout: 5000 });
    const models: Array<{ name: string } > = data?.models || [];
    if (!Array.isArray(models) || models.length === 0) return null;

    // Normalize to plain model IDs without the 'models/' prefix
    const ids = models.map((m) => (m.name?.startsWith('models/') ? m.name.slice(7) : m.name));

    // Prefer explicit env override if it's present in the list
    const envModel = (process.env.GEMINI_MODEL || '').trim();
    if (envModel && ids.includes(envModel)) return envModel;

    const preferences = [
      'gemini-1.5-flash-latest',
      'gemini-1.5-pro-latest',
      'gemini-1.5-flash-8b',
      'gemini-pro',
    ];

    for (const pref of preferences) {
      if (ids.includes(pref)) return pref;
    }

    // Fallback to the first available
    return ids[0] || null;
  } catch (error) {
    // If listing fails (permission/network), just return null to use defaults
    return null;
  }
}

async function tryGeminiModel(
  geminiClient: GoogleGenerativeAI,
  modelName: string,
  prompt: string
): Promise<{ success: boolean; text?: string; error?: string }> {
  try {
    const model = geminiClient.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    return { success: !!text, text: text || undefined };
  } catch (error: any) {
    // Log the error details for debugging
    const errorMsg = error.message || String(error);
    return { success: false, error: errorMsg };
  }
}


export async function getAIResponse(
  message: string,
  code?: string,
  language?: string
): Promise<string> {
  try {
    // Prefer Google Gemini if available, fallback to OpenAI
    const geminiClient = getGeminiClient();
    const openaiClient = getOpenAIClient();
    const providerPref = (process.env.AI_PROVIDER || '').toLowerCase();
    const preferOpenAI = providerPref === 'openai';
    const preferGemini = providerPref === 'gemini';
    
    if (!geminiClient && !openaiClient) {
      return 'AI service is not configured. Please add GOOGLE_API_KEY or OPENAI_API_KEY to your environment variables. You can still use the compiler without AI features.';
    }

    const systemPrompt = `You are a helpful AI coding assistant for CompileX, an online compiler platform. 
You help users understand code, debug errors, learn programming concepts, and improve their code quality.
Be concise, clear, and beginner-friendly when explaining concepts.`;

    const userPrompt = code
      ? `${message}\n\nHere's the ${language} code:\n\`\`\`${language}\n${code}\n\`\`\``
      : message;

    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

    // If explicitly preferring OpenAI, skip Gemini attempts
    if (preferOpenAI && openaiClient) {
      try {
        const completion = await openaiClient.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 500,
          temperature: 0.7,
        });

        const response = completion.choices[0]?.message?.content;
        if (response) {
          return response;
        }
      } catch (error: any) {
        console.error('OpenAI API error:', error.message);
        return `AI service temporarily unavailable. ${error.message || 'Please try again later or check your API keys.'}`;
      }
    }

    // Try Google Gemini first if available (unless explicitly preferring OpenAI)
    if (!preferOpenAI && geminiClient) {
      // Use cached model if available
      if (cachedGeminiModel) {
        const result = await tryGeminiModel(geminiClient, cachedGeminiModel, fullPrompt);
        if (result.success && result.text) {
          return result.text;
        }
        // Cached model failed, clear cache and try others
        cachedGeminiModel = null;
      }

    // Resolve compatible model dynamically when possible
    let dynamicModel: string | null = null;
    if (process.env.GOOGLE_API_KEY) {
      dynamicModel = await resolveGeminiModelFromAPI(process.env.GOOGLE_API_KEY);
    }

    // Allow env override first, then dynamic model, then defaults
    const envModel = (process.env.GEMINI_MODEL || '').trim();
    const defaultModels = [
      'gemini-1.5-flash-latest',
      'gemini-1.5-pro-latest',
      'gemini-1.5-flash-8b',
    ];
    const modelNames: string[] = [
      ...([envModel].filter(Boolean) as string[]),
      ...([dynamicModel].filter(Boolean) as string[]),
      ...defaultModels,
    ];
      
      let lastError: string | null = null;
      
      // Try each model
      for (const modelName of modelNames) {
        const result = await tryGeminiModel(geminiClient, modelName, fullPrompt);
        if (result.success && result.text) {
          // Cache the working model for next time
          cachedGeminiModel = modelName;
          console.log(`✅ Using Gemini model: ${modelName}`);
          return result.text;
        } else if (result.error) {
          lastError = result.error;
          // Log first error for debugging, but continue trying other models
          if (modelName === modelNames[0]) {
            console.error(`❌ Gemini model ${modelName} error: ${result.error}`);
          }
        }
      }
      
      // All Gemini models failed - log summary
      console.warn('⚠️  All Gemini models failed. Last error:', lastError);
      console.warn('💡 Tip: Make sure your GOOGLE_API_KEY is valid and has Generative AI API enabled in Google Cloud Console.');
      
      // If OpenAI is available, it will be used below
    }

    // Use OpenAI if Gemini is not available or failed, or if explicitly preferred
    if ((!preferGemini && openaiClient) || (preferOpenAI && openaiClient)) {
      const maxRetries = 3;
      let attempt = 0;
      let lastError: any = null;
      while (attempt < maxRetries) {
        try {
          const completion = await openaiClient.chat.completions.create({
            model: OPENAI_MODEL,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            max_tokens: 500,
            temperature: 0.7,
          });

          const response = completion.choices[0]?.message?.content;
          if (response) {
            return response;
          }
          break; // No content, don't loop
        } catch (error: any) {
          lastError = error;
          const status = error?.status || error?.response?.status;
          const isRateLimit = status === 429 || /rate limit|quota/i.test(error?.message || '');
          console.error('OpenAI API error:', error?.message || error);
          if (isRateLimit && attempt < maxRetries - 1) {
            // Exponential backoff: 500ms, 1500ms
            const delay = 500 * Math.pow(3, attempt);
            await sleep(delay);
            attempt++;
            continue;
          }
          if (isRateLimit) {
            return 'OpenAI rate limit reached (429). Reduce request frequency, check billing/quota, or set a different OPENAI_MODEL. See https://platform.openai.com/docs/guides/error-codes/api-errors.';
          }
          return `AI service temporarily unavailable. ${error.message || 'Please try again later or check your API keys.'}`;
        }
      }
    }

    // No AI providers available or all failed
    let errorMessage = 'AI service is currently unavailable.\n\n';
    
    if (geminiClient && !openaiClient) {
      errorMessage += '⚠️ Google Gemini API Error:\n';
      errorMessage += '• Your GOOGLE_API_KEY may be invalid or expired\n';
      errorMessage += '• Ensure the Generative AI API is enabled in Google Cloud Console\n';
      errorMessage += '• Verify your API key has the correct permissions\n';
      errorMessage += '• Visit: https://makersuite.google.com/app/apikey to create/verify your API key\n\n';
      errorMessage += '💡 Tip: You can also add OPENAI_API_KEY as a fallback option.';
    } else if (!geminiClient && !openaiClient) {
      errorMessage += 'No AI service is configured.\n\n';
      errorMessage += 'To enable AI features:\n';
      errorMessage += '1. Add GOOGLE_API_KEY to your .env file (get it from https://makersuite.google.com/app/apikey)\n';
      errorMessage += '2. Or add OPENAI_API_KEY to your .env file (get it from https://platform.openai.com/api-keys)';
    } else {
      errorMessage += 'Both AI services (Gemini and OpenAI) are unavailable.\n';
      errorMessage += 'Please check your API keys or try again later.';
    }
    
    errorMessage += '\n\n✅ You can still use the compiler features without AI assistance.';
    
    return errorMessage;
  } catch (error: any) {
    console.error('AI service error:', error);
    return 'AI service error: ' + (error.message || 'Unknown error. Please try again later.');
  }
}


