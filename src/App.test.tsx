import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {App} from './App';
import {createState, reduce, searchConversations} from './state/messenger';

beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

function send(text: string) {
    const input = screen.getByLabelText('Message');
    fireEvent.change(input, {target: {value: text}});
    fireEvent.keyDown(input, {key: 'Enter'});
}

test('sends a message, shows it as seen, then typing, then an answer', () => {
    render(<App />);
    const log = within(screen.getByRole('log'));
    send('Are you there?');
    expect(log.getByText('Are you there?')).toBeTruthy();
    expect(log.getByText('Sent')).toBeTruthy();
    act(() => vi.advanceTimersByTime(600));
    expect(log.getByText('Delivered')).toBeTruthy();
    act(() => vi.advanceTimersByTime(700));
    expect(log.getByText('Seen')).toBeTruthy();
    act(() => vi.advanceTimersByTime(500));
    expect(log.getByLabelText('Amara Bello is typing')).toBeTruthy();
    act(() => vi.advanceTimersByTime(5000));
    expect(log.queryByLabelText('Amara Bello is typing')).toBeNull();
    expect(log.getByText('Haha, exactly!')).toBeTruthy();
});

test('sends the emoji of the conversation when nothing is typed', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Send 👍'));
    expect(within(screen.getByRole('log')).getByText('👍')).toBeTruthy();
});

test('opens a conversation and clears what was unread', () => {
    render(<App />);
    expect(screen.getByLabelText('2 unread')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: /Launch crew/}));
    expect(screen.queryByLabelText('2 unread')).toBeNull();
    expect(within(screen.getByRole('main')).getByRole('heading').textContent).toBe('Launch crew 🚀');
});

test('brings everything back after a reload', () => {
    const {unmount} = render(<App />);
    send('Remember this');
    unmount();
    render(<App />);
    expect(within(screen.getByRole('log')).getByText('Remember this')).toBeTruthy();
});

test('searches names without accents, and messages', () => {
    const {conversations} = createState();
    expect(searchConversations(conversations, 'ines').map((conversation) => conversation.id)).toContain('ines');
    expect(searchConversations(conversations, 'IDLE TIMEOUT').map((conversation) => conversation.id)).toEqual(['tunde']);
    expect(searchConversations(conversations, 'nothing like this')).toEqual([]);
});

test('counts what arrives elsewhere as unread, and takes a reaction back', () => {
    const message = {id: 'new', authorId: 'mateo', text: 'Hello', time: 1};
    let state = reduce(createState(), {type: 'receive', id: 'mateo', message});
    const find = () => state.conversations.find((conversation) => conversation.id === 'mateo')!;
    expect(find().unread).toBe(1);
    state = reduce(state, {type: 'react', id: 'mateo', messageId: 'new', reaction: '❤️'});
    expect(find().messages.at(-1)!.reaction).toBe('❤️');
    state = reduce(state, {type: 'react', id: 'mateo', messageId: 'new', reaction: '❤️'});
    expect(find().messages.at(-1)!.reaction).toBeUndefined();
});

test('starts a conversation with the people chosen, and finds the one that is already there', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('New message'));
    fireEvent.change(screen.getByLabelText('To:'), {target: {value: 'yus'}});
    fireEvent.click(screen.getByRole('button', {name: 'Yusuf Demir'}));
    fireEvent.click(screen.getByRole('button', {name: 'Mateo Silva'}));
    fireEvent.click(screen.getByRole('button', {name: 'Start'}));
    expect(within(screen.getByRole('main')).getByRole('heading').textContent).toBe('Yusuf Demir, Mateo Silva');
    send('Hello both');
    expect(within(screen.getByRole('log')).getByText('Hello both')).toBeTruthy();

    const state = createState();
    const again = reduce(state, {type: 'create', id: 'new', memberIds: ['grace', 'tunde', 'ines']});
    expect(again.activeId).toBe('launch');
    expect(again.conversations).toHaveLength(state.conversations.length);
});

test('deletes a message, then every conversation, and brings the first ones back', () => {
    render(<App />);
    fireEvent.click(within(screen.getByText('You wish!', {selector: '.bubble'}).closest<HTMLElement>('.row')!).getByLabelText('Delete message'));
    expect(within(screen.getByRole('log')).queryByText('You wish!')).toBeNull();
    const count = createState().conversations.length;
    for (let i = 0; i < count; i++) {
        fireEvent.click(screen.getByLabelText('Conversation information'));
        fireEvent.click(screen.getByRole('button', {name: 'Delete conversation'}));
    }
    expect(screen.getByText('No conversations yet.')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Settings'));
    fireEvent.click(screen.getByRole('button', {name: 'Bring back the first conversations'}));
    expect(screen.getByRole('button', {name: /Launch crew/})).toBeTruthy();
});
