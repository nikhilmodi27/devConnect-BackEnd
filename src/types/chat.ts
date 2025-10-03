// Interface for chat message event
export interface JoinChatPayload {
  firstName: string;
  userId: string;
  targetUserId: string;
}

export interface SendMessagePayload {
  firstName: string;
  lastName: string;
  userId: string;
  targetUserId: string;
  text: string;
}
