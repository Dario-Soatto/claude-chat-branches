import Anthropic from '@anthropic-ai/sdk';
import { Message } from '@/types/chat';

// 1. SECURITY: Initialize the client (server-side only!)
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// 2. TYPE SAFETY: Define what we expect back from Claude
interface ClaudeResponse {
  content: string;
  error?: string;
}

// 3. MAIN FUNCTION: Send messages to Claude
export async function sendMessageToClaude(
    messages: Message[]
  ): Promise<ClaudeResponse> {
    try {
      // 4. VALIDATION: Check if API key exists
      if (!process.env.ANTHROPIC_API_KEY) {
        return {
          content: '',
          error: 'Claude API key not configured'
        };
      }
  
      // 5. DATA TRANSFORMATION: Convert our Message type to Claude's expected format
      const anthropicMessages = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));
  
      // 6. API CALL: Send to Claude
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',  // Latest model
        max_tokens: 1000,
        messages: anthropicMessages,
      });
  
      // 7. RESPONSE HANDLING: Extract the text content
      const content = response.content[0];
      
      if (content.type !== 'text') {
        return {
          content: '',
          error: 'Unexpected response format from Claude'
        };
      }
  
      return {
        content: content.text,
      };
  
    } catch (error) {
      // 8. ERROR HANDLING: Catch and return user-friendly errors
      console.error('Claude API error:', error);
      
      return {
        content: '',
        error: error instanceof Error ? error.message : 'Failed to get response from Claude'
      };
    }
  }    