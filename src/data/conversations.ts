import type {Conversation, Message} from '../types';
import {ME} from './people';

/** How a conversation begins. */
export const BLANK = {unread: 0, color: '#0099ff', emoji: '👍', isMuted: false, typingId: null};

const MINUTE = 60_000;

/** Each line is an author, a text, and how many minutes ago it was. */
function write(conversationId: string, lines: [authorId: string, text: string, minutesAgo: number, reaction?: string][]): Message[] {
    const now = Date.now();
    return lines.map(([authorId, text, minutesAgo, reaction], index) => ({
        id: `${conversationId}-${index}`,
        authorId,
        text,
        time: now - minutesAgo * MINUTE,
        ...(authorId === ME && {status: 'seen' as const}),
        ...(reaction && {reaction})
    }));
}

export function createConversations(): Conversation[] {
    return [
        {
            ...BLANK,
            id: 'amara',
            memberIds: ['amara'],
            messages: write('amara', [
                ['amara', 'Did you ever finish that board game?', 1465],
                [ME, 'The checkers one?', 1463],
                [ME, 'I rebuilt it last week, tables and all', 1462, '😮'],
                ['amara', 'With actual table tags? 😂', 1460],
                ['amara', 'I need to see this', 26],
                [ME, 'Come over on Saturday and I will let you lose at it', 24, '😆'],
                ['amara', 'You wish!', 9]
            ])
        },
        {
            ...BLANK,
            id: 'launch',
            memberIds: ['tunde', 'ines', 'grace'],
            title: 'Launch crew 🚀',
            color: '#7646ff',
            emoji: '🚀',
            unread: 2,
            messages: write('launch', [
                [ME, 'Final designs are in the folder', 95],
                ['ines', 'The new cover looks so good', 90, '❤️'],
                ['tunde', 'Build is green', 48],
                ['grace', 'Shipping at 4?', 47]
            ])
        },
        {
            ...BLANK,
            id: 'tunde',
            memberIds: ['tunde'],
            color: '#13cf13',
            messages: write('tunde', [
                ['tunde', 'The socket keeps dropping behind the proxy', 220],
                [ME, 'Check the idle timeout. Mine was 60 seconds', 214],
                ['tunde', 'That was it. You are a legend', 201]
            ])
        },
        {...BLANK, id: 'mateo', memberIds: ['mateo'], color: '#ff7e29', emoji: '⚽', messages: write('mateo', [['mateo', 'Five a side on Thursday?', 1700], [ME, 'Count me in', 1695]])},
        {...BLANK, id: 'ines', memberIds: ['ines'], unread: 1, messages: write('ines', [[ME, 'Which paper did you choose?', 3100], ['ines', 'The matte one, 170 grams', 3040]])},
        {...BLANK, id: 'yusuf', memberIds: ['yusuf'], messages: write('yusuf', [['yusuf', 'Invoice received, thank you', 9000]])}
    ];
}
