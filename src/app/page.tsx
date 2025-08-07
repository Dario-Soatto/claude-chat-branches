'use client';
import ChatContainer from '@/components/Chat/ChatContainer';
import ConversationTree from '@/components/Sidebar/ConversationTree';
import { useConversationTree } from '@/hooks/useConversationTree';

export default function Home() {
  // 🧠 LEARNING: Move the conversation tree to the page level
  // so both ChatContainer and Sidebar can access it
  const {
    conversationTree,
    currentBranchId,
    initializeTree,
    addMessage,
    createBranch,
    switchToBranch,
    getCurrentMessages,
    getAllBranches,
  } = useConversationTree();

  const handleBranchSelect = (branchId: string) => {
    const success = switchToBranch(branchId);
    if (success) {
      console.log('Switched to branch:', branchId);
    } else {
      console.error('Failed to switch to branch:', branchId);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b px-4 py-3">
        <h1 className="text-xl font-semibold font-mono text-black">Claude Chat with Branching</h1>
      </header>
      
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 bg-white border-r overflow-y-auto">
          <ConversationTree
            branches={getAllBranches()}
            currentBranchId={currentBranchId}
            onBranchSelect={handleBranchSelect}
          />
        </aside>
        
        {/* Main chat area */}
        <main className="flex-1 flex flex-col">
          <ChatContainer
            // Pass the tree functions as props
            conversationTreeHook={{
              initializeTree,
              addMessage,
              createBranch,
              getCurrentMessages,
            }}
          />
        </main>
      </div>
    </div>
  );
}