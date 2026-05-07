export interface ChatMessage {
  id?: number;
  conversationId: number;
  senderId: number;
  receiverId: number;
  senderName: string;
  receiverName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
}

export interface Conversation {
  id?: number;
  participantIds: number[];
  participantNames: { [id: number]: string };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: { [userId: number]: number };
}