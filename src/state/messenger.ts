import {BLANK, createConversations} from '../data/conversations';
import {ME, people} from '../data/people';
import type {Conversation, Message, MessengerState, Status} from '../types';

export type Action =
    | {type: 'open'; id: string}
    | {type: 'create'; id: string; memberIds: string[]}
    | {type: 'delete'; id: string}
    | {type: 'reset'}
    | {type: 'delete-message'; id: string; messageId: string}
    | {type: 'send'; id: string; message: Message}
    | {type: 'receive'; id: string; message: Message}
    | {type: 'typing'; id: string; authorId: string | null}
    | {type: 'status'; id: string; status: Status}
    | {type: 'react'; id: string; messageId: string; reaction: string}
    | {type: 'customize'; id: string; changes: Partial<Pick<Conversation, 'color' | 'emoji' | 'isMuted'>>};

export function createState(): MessengerState {
    const conversations = createConversations();
    return {conversations, activeId: conversations[0]!.id};
}

function change(state: MessengerState, id: string, changes: (conversation: Conversation) => Partial<Conversation>): MessengerState {
    return {
        ...state,
        conversations: state.conversations.map((conversation) => conversation.id === id ? {...conversation, ...changes(conversation)} : conversation)
    };
}

export function reduce(state: MessengerState, action: Action): MessengerState {
    switch (action.type) {
        case 'open':
            return {...change(state, action.id, () => ({unread: 0})), activeId: action.id};
        case 'create': {
            const existing = state.conversations.find(({memberIds}) => memberIds.length === action.memberIds.length && memberIds.every((id) => action.memberIds.includes(id)));
            if (existing) {
                return reduce(state, {type: 'open', id: existing.id});
            }
            return {conversations: [...state.conversations, {...BLANK, id: action.id, memberIds: action.memberIds, messages: []}], activeId: action.id};
        }
        case 'delete': {
            const conversations = state.conversations.filter(({id}) => id !== action.id);
            return {conversations, activeId: state.activeId === action.id ? sortConversations(conversations)[0]?.id ?? '' : state.activeId};
        }
        case 'reset':
            return createState();
        case 'delete-message':
            return change(state, action.id, ({messages}) => ({messages: messages.filter(({id}) => id !== action.messageId)}));
        case 'send':
            return change(state, action.id, ({messages}) => ({messages: [...messages, action.message]}));
        case 'receive':
            return change(state, action.id, ({messages, unread}) => ({
                messages: [...messages, action.message],
                typingId: null,
                unread: state.activeId === action.id ? 0 : unread + 1
            }));
        case 'typing':
            return change(state, action.id, () => ({typingId: action.authorId}));
        case 'status':
            return change(state, action.id, ({messages}) => ({
                messages: messages.map((message) => message.authorId === ME && message.status !== 'seen' ? {...message, status: action.status} : message)
            }));
        case 'react':
            return change(state, action.id, ({messages}) => ({
                // The same reaction again takes it back.
                messages: messages.map((message) => message.id === action.messageId ? {...message, reaction: message.reaction === action.reaction ? undefined : action.reaction} : message)
            }));
        case 'customize':
            return change(state, action.id, () => action.changes);
    }
}

export function getTitle(conversation: Conversation): string {
    return conversation.title ?? conversation.memberIds.map((id) => people[id]!.name).join(', ');
}

/** Empty conversations first, then newest messages. */
export function sortConversations(conversations: Conversation[]): Conversation[] {
    const timeOf = (conversation: Conversation) => conversation.messages.at(-1)?.time ?? Infinity;
    return conversations.toSorted((first, second) => timeOf(second) === timeOf(first) ? 0 : timeOf(second) - timeOf(first));
}

export function searchConversations(conversations: Conversation[], term: string): Conversation[] {
    const wanted = normalize(term);
    return conversations.filter((conversation) => {
        const names = conversation.memberIds.map((id) => people[id]!.name);
        return [getTitle(conversation), ...names, ...conversation.messages.map((message) => message.text)].some((text) => normalize(text).includes(wanted));
    });
}

/** So that `ines` finds Inès. */
export function normalize(text: string): string {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}
