import { NextRequest, NextResponse } from 'next/server';
import { sendMessageToClaude } from '@/lib/claude';
import { Message } from '@/types/chat';

// This handles POST requests to /api/chat
export async function POST(request: NextRequest) {
    try {
      // 1. EXTRACT DATA: Get the messages from the request body
      const body = await request.json();
      const messages: Message[] = body.messages;
  
      // 2. VALIDATION: What should you check here?
      // Hint: What if messages is empty or invalid?
      if (!messages || messages.length === 0) {
        return NextResponse.json({ error: 'No messages provided' }, { status: 400 });
      }
  
      // 3. CALL CLAUDE: Use your claude client
      // const result = await ???
      const result = await sendMessageToClaude(messages);
  
      // 4. RETURN RESPONSE: Send back JSON
      // return NextResponse.json(???)
      return NextResponse.json(result);

    } catch (error) {
      // 5. ERROR HANDLING: What should happen if something goes wrong?
      console.error('API route error:', error);
      // return NextResponse.json(???, { status: ??? })
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  }