export interface Message {
    id: string;           // Why: Need unique ID for React keys and referencing
    content: string;      // Why: The actual text content
    role: 'user' | 'assistant';  // Why: Matches Claude API format
    timestamp: Date;      // Why: Display chronological order
  }

export interface ConversationBranch {
    id: string;                    // Why: Unique identifier for this branch
    parentMessageId: string | null; // Why: Which message did we branch from? (null = root)
    messages: Message[];           // Why: All messages in this branch path
    childBranchIds: string[];      // Why: Links to branches that split from this one
    title?: string;                // Why: Optional user-friendly name
    createdAt: Date;              // Why: When this branch was created
  }

export interface ConversationTree {
    id: string;                           // Why: Unique ID for this entire conversation
    branches: Map<string, ConversationBranch>; // Why: Fast lookup of any branch by ID
    currentBranchId: string;              // Why: Which branch is currently active
    createdAt: Date;                      // Why: When conversation started
    updatedAt: Date;                      // Why: Last activity timestamp
  }

