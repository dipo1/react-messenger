import {useCallback, useEffect, useReducer, useRef} from 'react';
import {ME, people} from '../data/people';
import type {MessengerState} from '../types';
import {type Action, createState, reduce} from './messenger';

const KEY = 'react-messenger.v1';

function load(): MessengerState {
    try {
        const saved = localStorage.getItem(KEY);
        if (saved) {
            const state = JSON.parse(saved) as MessengerState;
            // Nobody is still typing after a reload.
            return {...state, conversations: state.conversations.map((conversation) => ({...conversation, typingId: null}))};
        }
    } catch (e) {
        console.warn('The saved conversations could not be read.', e);
    }
    return createState();
}

/** Timers simulate replies. */
export function useMessenger() {
    const [state, dispatch] = useReducer(reduce, undefined, load);
    const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
    const replyCounts = useRef(new Map<string, number>());

    useEffect(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('The conversations could not be saved.', e);
        }
    }, [state]);

    useEffect(() => {
        const pending = timers.current;
        return () => pending.forEach(clearTimeout);
    }, []);

    const schedule = useCallback((delay: number, action: () => Action) => {
        const timer = setTimeout(() => {
            timers.current.delete(timer);
            dispatch(action());
        }, delay);
        timers.current.add(timer);
    }, []);

    const send = useCallback((id: string, memberIds: string[], text: string, image?: string) => {
        dispatch({type: 'send', id, message: {id: crypto.randomUUID(), authorId: ME, text, time: Date.now(), status: 'sent', ...(image && {image})}});
        const count = replyCounts.current.get(id) ?? 0;
        replyCounts.current.set(id, count + 1);
        const author = people[memberIds[count % memberIds.length]!]!;
        const reply = author.replies[count % author.replies.length]!;
        const typingTime = 900 + reply.length * 40;
        schedule(500, () => ({type: 'status', id, status: 'delivered'}));
        schedule(1200, () => ({type: 'status', id, status: 'seen'}));
        schedule(1700, () => ({type: 'typing', id, authorId: author.id}));
        schedule(1700 + typingTime, () => ({type: 'receive', id, message: {id: crypto.randomUUID(), authorId: author.id, text: reply, time: Date.now()}}));
    }, [schedule]);

    return {state, dispatch, send};
}
