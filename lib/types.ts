export interface User {
  id: string;
  name: string;
  isOnline: boolean;
  currentConnection: string | null; // ID of the user they're connected to
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
}

export interface ConnectionRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'rejected';
}