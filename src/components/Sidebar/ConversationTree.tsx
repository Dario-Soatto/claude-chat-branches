'use client';
import { ConversationBranch } from '@/types/chat';

interface ConversationTreeProps {
  branches: ConversationBranch[];
  currentBranchId: string;
  onBranchSelect: (branchId: string) => void;
}

export default function ConversationTree({ 
  branches, 
  currentBranchId, 
  onBranchSelect 
}: ConversationTreeProps) {
  // 🧠 LEARNING: Find the root branch (has no parent)
  const rootBranch = branches.find(branch => branch.parentMessageId === null);
  
  if (!rootBranch) {
    return (
      <div className="p-4 text-gray-500 text-sm text-black font-mono">
        No conversation branches yet
      </div>
    );
  }

  // 🧠 LEARNING: Recursive function to build tree structure
  const renderBranch = (branch: ConversationBranch, depth: number = 0) => {
    const isCurrentBranch = branch.id === currentBranchId;
    const childBranches = branches.filter(b => 
      branch.childBranchIds.includes(b.id)
    );

    return (
      <div key={branch.id} className="mb-2">
        {/* Branch Node */}
        <div
          className={`p-2 rounded cursor-pointer transition-colors ${
            isCurrentBranch 
              ? 'bg-blue-100 border-l-4 border-blue-500' 
              : 'hover:bg-gray-100'
          }`}
          style={{ marginLeft: `${depth * 16}px` }}
          onClick={() => onBranchSelect(branch.id)}
        >
          <div className="flex items-center space-x-2">
            {/* Branch Icon */}
            <div className={`w-2 h-2 rounded-full ${
              isCurrentBranch ? 'bg-blue-500' : 'bg-gray-400'
            }`} />
            
            {/* Branch Title */}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${
                isCurrentBranch ? 'text-blue-900' : 'text-gray-900'
              }`}>
                {branch.title}
              </p>
              <p className="text-xs text-gray-500">
                {branch.messages.length} message{branch.messages.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Current Branch Indicator */}
            {isCurrentBranch && (
              <div className="text-blue-500 text-xs font-medium">
                Current
              </div>
            )}
          </div>
        </div>

        {/* Child Branches (Recursive) */}
        {childBranches.map(childBranch => 
          renderBranch(childBranch, depth + 1)
        )}
      </div>
    );
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-900">
        Conversation Branches
      </h3>
      
      <div className="space-y-1">
        {renderBranch(rootBranch)}
      </div>
      
      {/* Branch Count */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          {branches.length} branch{branches.length !== 1 ? 'es' : ''} total
        </p>
      </div>
    </div>
  );
}