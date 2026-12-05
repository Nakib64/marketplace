'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MessageSquare, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { connectSocket } from '@/lib/socket/socketClient';
import {
  WorkroomChannel,
  WorkroomMessage,
  WorkroomEscrowContext,
  BackendMessageItem,
  mapBackendMessage,
} from '../types/messageTypes';
import { messagesApi } from '../api/messagesApi';
import { contractsApi } from '@/features/contracts/api/contractsApi';
import { ContractDetail } from '@/features/contracts/types/contractsTypes';
import { WorkroomChannelSidebar } from './WorkroomChannelSidebar';
import { WorkroomChatHeader } from './WorkroomChatHeader';
import { WorkroomMessageBubble } from './WorkroomMessageBubble';
import { WorkroomMessageComposer } from './WorkroomMessageComposer';
import { WorkroomTelemetrySidebar } from './WorkroomTelemetrySidebar';
import { Button } from '@/components/ui/Button';

export const WorkroomsView: React.FC = () => {
  const searchParams = useSearchParams();
  const targetConversationId = searchParams.get('conversationId');
  const targetContractId = searchParams.get('contractId');
  const targetJobId = searchParams.get('jobId');

  const user = useAuthStore((s) => s.user);
  const currentUserId = user?.id;

  const [channels, setChannels] = useState<WorkroomChannel[]>([]);
  const [contracts, setContracts] = useState<ContractDetail[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [messages, setMessages] = useState<WorkroomMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [convList, userContracts] = await Promise.all([
          messagesApi.getConversations(),
          contractsApi.getUserContracts().catch(() => []),
        ]);

        if (!isMounted) return;
        setChannels(convList);
        setContracts(userContracts);

        // Resolve active conversation by query params if present
        let matchedId = '';
        if (targetConversationId && convList.some((c) => c.id === targetConversationId)) {
          matchedId = targetConversationId;
        } else if (targetContractId) {
          const directConv = await messagesApi.getContractConversation(targetContractId);
          if (directConv?.id) {
            matchedId = directConv.id;
            // If direct conversation wasn't in initial list, refresh list
            if (!convList.some((c) => c.id === directConv.id)) {
              const refreshed = await messagesApi.getConversations();
              if (isMounted) setChannels(refreshed);
            }
          }
        } else if (targetJobId) {
          const matchingChannel = convList.find((c) => c.jobId === targetJobId);
          if (matchingChannel) matchedId = matchingChannel.id;
        }

        if (matchedId) {
          setActiveChannelId(matchedId);
        } else if (convList.length > 0) {
          setActiveChannelId((prev) =>
            prev && convList.some((c) => c.id === prev) ? prev : convList[0].id
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [targetConversationId, targetContractId, targetJobId]);

  useEffect(() => {
    if (!activeChannelId) {
      setMessages([]);
      return;
    }

    messagesApi.getMessages(activeChannelId, currentUserId).then(setMessages);
    messagesApi.markAsRead(activeChannelId);

    const socket = connectSocket();

    const joinActiveRoom = () => {
      socket.emit('join_conversation', { conversationId: activeChannelId });
    };

    if (socket.connected) {
      joinActiveRoom();
    }
    socket.on('connect', joinActiveRoom);

    const handleNewMessage = (rawMsg: BackendMessageItem) => {
      if (rawMsg.conversationId === activeChannelId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === rawMsg.id)) return prev;
          return [...prev, mapBackendMessage(rawMsg, currentUserId)];
        });
      }
      setChannels((prev) =>
        prev.map((c) =>
          c.id === rawMsg.conversationId
            ? { ...c, lastMessage: rawMsg.content, timestamp: 'Just now' }
            : c
        )
      );
    };

    const handleConversationUpdated = (data: {
      conversationId: string;
      lastMessage: BackendMessageItem;
    }) => {
      if (data?.conversationId === activeChannelId && data?.lastMessage) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === data.lastMessage.id)) return prev;
          return [...prev, mapBackendMessage(data.lastMessage, currentUserId)];
        });
      }
      if (data?.conversationId && data?.lastMessage) {
        setChannels((prev) =>
          prev.map((c) =>
            c.id === data.conversationId
              ? { ...c, lastMessage: data.lastMessage.content, timestamp: 'Just now' }
              : c
          )
        );
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('conversation_updated', handleConversationUpdated);

    return () => {
      socket.off('connect', joinActiveRoom);
      socket.emit('leave_conversation', { conversationId: activeChannelId });
      socket.off('new_message', handleNewMessage);
      socket.off('conversation_updated', handleConversationUpdated);
    };
  }, [activeChannelId, currentUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeChannel = channels.find((c) => c.id === activeChannelId);

  // Match contract context for active conversation
  const activeContract = contracts.find(
    (c) =>
      (c as unknown as { jobId?: string }).jobId === activeChannel?.jobId ||
      c.title === activeChannel?.title
  );

  const escrowContext: WorkroomEscrowContext | null = activeContract
    ? {
        milestoneTitle: activeContract.title || activeChannel?.title || 'Execution Milestone',
        lockedAmount: Number(activeContract.amount || 0),
        currency: activeContract.currency || 'USD',
        releasedAmount:
          activeContract.status === 'COMPLETED' ? Number(activeContract.amount || 0) : 0,
        remainingAmount:
          activeContract.status === 'COMPLETED' ? 0 : Number(activeContract.amount || 0),
        slaGraceRemaining: '48h Review SLA Window',
        artifacts: [],
      }
    : null;

  const handleSendMessage = async (text: string) => {
    if (!activeChannelId) return;
    try {
      const newMsg = await messagesApi.sendMessage(activeChannelId, text, currentUserId);
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
      setChannels((prev) =>
        prev.map((c) =>
          c.id === activeChannelId
            ? { ...c, lastMessage: text, timestamp: 'Just now' }
            : c
        )
      );
    } catch {
      // Message sending handled gracefully
    }
  };

  if (isLoading) {
    return (
      <div className="flex w-full h-[calc(100vh-6rem)] rounded-md border border-outline bg-surface-elevated overflow-hidden">
        <div className="w-72 border-r border-outline p-4 space-y-3 hidden md:block">
          <div className="h-6 w-32 rounded bg-surface-secondary animate-pulse" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-sm bg-surface-secondary animate-pulse" />
          ))}
        </div>
        <div className="flex-1 p-6 space-y-4">
          <div className="h-12 w-full rounded-sm bg-surface-secondary animate-pulse" />
          <div className="h-44 w-full rounded-sm bg-surface-secondary animate-pulse" />
        </div>
        <div className="w-72 border-l border-outline p-4 space-y-3 hidden xl:block">
          <div className="h-40 rounded-sm bg-surface-secondary animate-pulse" />
          <div className="h-32 rounded-sm bg-surface-secondary animate-pulse" />
        </div>
      </div>
    );
  }

  if (channels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] px-4 text-center">
        <div className="w-16 h-16 rounded-md bg-surface-secondary border border-outline flex items-center justify-center mb-4 text-primary">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h2 className="font-headline text-headline-sm text-on-surface mb-2">No Active Conversations</h2>
        <p className="font-body text-body-md text-on-surface-muted max-w-md mb-6">
          Conversations start when reviewing an RFQ quote or initiating a Purchase Order workroom.
        </p>
        <Link href="/dashboard/rfqs">
          <Button variant="primary" className="flex items-center gap-2">
            <span>View Workspace RFQs</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full h-[calc(100vh-6rem)] rounded-md border border-outline bg-surface-elevated overflow-hidden">
      {/* Left Pane: Conversation List */}
      <WorkroomChannelSidebar
        channels={channels}
        activeChannelId={activeChannelId}
        onSelectChannel={setActiveChannelId}
      />

      {/* Main Chat Pane */}
      <section className="flex-1 bg-surface flex flex-col justify-between overflow-hidden">
        {activeChannel ? (
          <>
            <WorkroomChatHeader channel={activeChannel} />

            {/* Message Thread */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto flex flex-col gap-4">
              {messages.length === 0 ? (
                <div className="flex-1 flex items-center justify-center font-body text-body-sm text-on-surface-muted">
                  No messages yet. Send a message to start the conversation.
                </div>
              ) : (
                messages.map((msg) => (
                  <WorkroomMessageBubble key={msg.id} message={msg} />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <WorkroomMessageComposer onSendMessage={handleSendMessage} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center font-body text-body-md text-on-surface-muted">
            Select a conversation to start chatting.
          </div>
        )}
      </section>

      {/* Right Telemetry Escrow Sidebar (Visible on desktop when contract context is available) */}
      {activeContract && escrowContext && (
        <div className="hidden xl:flex h-full border-l border-outline">
          <WorkroomTelemetrySidebar
            context={escrowContext}
            contractId={activeContract.id}
          />
        </div>
      )}
    </div>
  );
};
