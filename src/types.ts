export interface Person {
    id: string;
    name: string;
    /** Two colours for the picture. */
    colors: [string, string];
    isActive: boolean;
    /** Minutes since the person was last here. */
    lastActive?: number;
    replies: string[];
}

export type Status = 'sent' | 'delivered' | 'seen';

export interface Message {
    id: string;
    authorId: string;
    text: string;
    time: number;
    /** Only for one's own messages. */
    status?: Status;
    reaction?: string;
}

export interface Conversation {
    id: string;
    memberIds: string[];
    title?: string;
    messages: Message[];
    unread: number;
    color: string;
    emoji: string;
    isMuted: boolean;
    typingId: string | null;
}

export interface MessengerState {
    conversations: Conversation[];
    activeId: string;
}
