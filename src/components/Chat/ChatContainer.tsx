'use client';
import { useState } from 'react';
import { Message } from '@/types/chat';
import { useConversationTree } from '@/hooks/useConversationTree';

// Keep your MessageBubble component as is...
function MessageBubble({ 
  message, 
  onBranch 
}: { 
  message: Message; 
  onBranch: (messageId: string) => void;
}) {
  const [showBranchButton, setShowBranchButton] = useState(false);

  return (
    <div
      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
      onMouseEnter={() => setShowBranchButton(true)}
      onMouseLeave={() => setShowBranchButton(false)}
    >
      <div className="relative group">
        <div
          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
            message.role === 'user'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-900'
          }`}
        >
          <p className="text-sm">{message.content}</p>
          <p className="text-xs opacity-70 mt-1">
            {message.timestamp.toLocaleTimeString()}
          </p>
        </div>
        
        {showBranchButton && (
          <button
            onClick={() => onBranch(message.id)}
            className="absolute -right-12 top-1/2 transform -translate-y-1/2 bg-green-500 text-white text-xs px-2 py-1 rounded hover:bg-green-600"
          >
            Branch
          </button>
        )}
      </div>
    </div>
  );
}

interface ChatContainerProps {
  conversationTreeHook: {
    initializeTree: (message: Message) => void;
    addMessage: (message: Message) => void;
    createBranch: (messageId: string) => string | null;
    getCurrentMessages: () => Message[];
  };
}

export default function ChatContainer({ conversationTreeHook }: ChatContainerProps) {
  // 🧠 REPLACE simple state with conversation tree


  const { initializeTree, addMessage, createBranch, getCurrentMessages } = conversationTreeHook;
  // 🧠 LEARNING: Now messages come from the tree, not local state
  const messages = getCurrentMessages();

  // Keep these simple states
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;
    
    await sendMessage();
  };

  const sendMessage = async () => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      content: input.trim(),
      role: 'user',
      timestamp: new Date(),
    };
  
    // 🧠 LEARNING: Initialize tree with first message, or add to existing tree
    let currentMessages: Message[];
    
    if (messages.length === 0) {
      initializeTree(userMessage);
      currentMessages = [userMessage]; // We know this is the only message
    } else {
      addMessage(userMessage);
      currentMessages = [...messages, userMessage]; // Use existing messages + new one
    }
  
    setInput('');
    setIsLoading(true);
  
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: currentMessages,
        }),
      });
  
      const data = await response.json();
  
      if (data.error) {
        throw new Error(data.error);
      }
  
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        content: data.content,
        role: 'assistant',
        timestamp: new Date(),
      };
  
      addMessage(assistantMessage);
  
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        content: `Sorry, there was an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        role: 'assistant',
        timestamp: new Date(),
      };
      
      addMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 🧠 LEARNING: Now branching actually works!
  const handleBranch = (messageId: string) => {
    const newBranchId = createBranch(messageId);
    
    if (newBranchId) {
      console.log(`Successfully created branch: ${newBranchId}`);
      // The hook automatically switches to the new branch
    } else {
      console.error('Failed to create branch');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8 font-mono">
            <p>Start a conversation with Claude!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onBranch={handleBranch}
            />
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-900 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
              <p className="text-sm">Claude is thinking...</p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t p-4 font-mono">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 text-black"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}