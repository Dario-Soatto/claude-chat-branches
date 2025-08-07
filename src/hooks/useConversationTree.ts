'use client';
import { useState, useCallback } from 'react';
import { Message, ConversationBranch, ConversationTree } from '@/types/chat';

export function useConversationTree() {
  const [conversationTree, setConversationTree] = useState<ConversationTree | null>(null);
  const [currentBranchId, setCurrentBranchId] = useState<string>('');

  // 🧠 LEARNING: Initialize a new conversation tree
  const initializeTree = useCallback((firstMessage: Message) => {
    const branchId = crypto.randomUUID();
    const treeId = crypto.randomUUID();

    const initialBranch: ConversationBranch = {
      id: branchId,
      parentMessageId: null, // Root branch
      messages: [firstMessage],
      childBranchIds: [],
      title: 'Main conversation',
      createdAt: new Date(),
    };

    const tree: ConversationTree = {
      id: treeId,
      branches: new Map([[branchId, initialBranch]]),
      currentBranchId: branchId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setConversationTree(tree);
    setCurrentBranchId(branchId);
    return tree;
  }, []);

  const addMessage = useCallback((message: Message) => {
    setConversationTree(prev => {
      if (!prev) return prev;
  
      // Use the current branch ID from the tree, not from closure
      const currentBranchFromTree = prev.currentBranchId;
      
      if (!currentBranchFromTree) {
        console.error('No current branch ID in tree');
        return prev;
      }
  
      const newBranches = new Map(prev.branches);
      const currentBranch = newBranches.get(currentBranchFromTree);
      
      if (!currentBranch) {
        console.error('Current branch not found:', currentBranchFromTree);
        return prev;
      }
  
      const updatedBranch: ConversationBranch = {
        ...currentBranch,
        messages: [...currentBranch.messages, message],
      };
  
      newBranches.set(currentBranchFromTree, updatedBranch);
  
      console.log('Added message to branch:', currentBranchFromTree, 'Total messages:', updatedBranch.messages.length);
  
      return {
        ...prev,
        branches: newBranches,
        updatedAt: new Date(),
      };
    });
  }, []); // 🧠 IMPORTANT: Empty dependency array!

  const createBranch = useCallback((fromMessageId: string, title?: string) => {
    if (!conversationTree || !currentBranchId) return null;

    const currentBranch = conversationTree.branches.get(currentBranchId);
    if (!currentBranch) return null;

    // Find the message we're branching from
    const messageIndex = currentBranch.messages.findIndex(msg => msg.id === fromMessageId);
    if (messageIndex === -1) return null;

    // Create new branch with messages up to (and including) the branch point
    const messagesUpToBranch = currentBranch.messages.slice(0, messageIndex + 1);
    const newBranchId = crypto.randomUUID();

    const newBranch: ConversationBranch = {
      id: newBranchId,
      parentMessageId: fromMessageId,
      messages: messagesUpToBranch,
      childBranchIds: [],
      title: title || `Branch from "${messagesUpToBranch[messagesUpToBranch.length - 1].content.substring(0, 30)}..."`,
      createdAt: new Date(),
    };

    setConversationTree(prev => {
      if (!prev) return prev;

      const newBranches = new Map(prev.branches);
      
      // Add the new branch
      newBranches.set(newBranchId, newBranch);
      
      // Update the current branch to reference this new child
      const updatedCurrentBranch = newBranches.get(currentBranchId);
      if (updatedCurrentBranch) {
        newBranches.set(currentBranchId, {
          ...updatedCurrentBranch,
          childBranchIds: [...updatedCurrentBranch.childBranchIds, newBranchId]
        });
      }

      return {
        ...prev,
        branches: newBranches,
        currentBranchId: newBranchId, // Switch to the new branch
        updatedAt: new Date(),
      };
    });

    setCurrentBranchId(newBranchId);
    return newBranchId;
  }, [conversationTree, currentBranchId]);

  // 🧠 LEARNING: Switch to a different branch
  const switchToBranch = useCallback((branchId: string) => {
    if (!conversationTree || !conversationTree.branches.has(branchId)) return false;

    setCurrentBranchId(branchId);
    setConversationTree(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        currentBranchId: branchId,
        updatedAt: new Date(),
      };
    });

    return true;
  }, [conversationTree]);

  // 🧠 LEARNING: Get current branch messages
  const getCurrentMessages = useCallback((): Message[] => {
    if (!conversationTree) return [];
    
    const currentBranch = conversationTree.branches.get(conversationTree.currentBranchId);
    const messages = currentBranch?.messages || [];
    
    console.log('Getting current messages:', messages.length, 'from branch:', conversationTree.currentBranchId);
    
    return messages;
  }, [conversationTree]); // Only depend on conversationTree

  // 🧠 LEARNING: Get all branches for display
  const getAllBranches = useCallback((): ConversationBranch[] => {
    if (!conversationTree) return [];
    return Array.from(conversationTree.branches.values());
  }, [conversationTree]);

  return {
    conversationTree,
    currentBranchId,
    initializeTree,
    addMessage,
    createBranch,
    switchToBranch,
    getCurrentMessages,
    getAllBranches,
  };

}