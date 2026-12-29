import {type CSSProperties, useState} from 'react';
import {Avatar} from './components/Avatar';
import {Composer} from './components/Composer';
import {ConversationList} from './components/ConversationList';
import {Icon} from './components/Icon';
import {InfoPanel} from './components/InfoPanel';
import {MessageList} from './components/MessageList';
import {getPresence} from './components/presence';
import {Recipients} from './components/Recipients';
import {getTitle} from './state/messenger';
import {useMessenger} from './state/useMessenger';

export function App() {
    const {state, dispatch, send} = useMessenger();
    const [showsInfo, setShowsInfo] = useState(false);
    const [isComposing, setIsComposing] = useState(false);
    // On a phone, the list and the conversation take turns.
    const [showsConversation, setShowsConversation] = useState(false);
    const conversation = state.conversations.find((candidate) => candidate.id === state.activeId);
    const classes = ['messenger', showsInfo && conversation && 'with-info', showsConversation && 'with-conversation'].filter(Boolean).join(' ');

    return (
        <div className={classes} style={{'--accent': conversation?.color ?? '#0099ff'} as CSSProperties}>
            <ConversationList conversations={state.conversations} activeId={state.activeId} onReset={() => dispatch({type: 'reset'})} onCompose={() => {
                setIsComposing(true);
                setShowsConversation(true);
            }} onOpen={(id) => {
                dispatch({type: 'open', id});
                setIsComposing(false);
                setShowsConversation(true);
            }} />
            <main className="chat">
                {isComposing ? (
                    <Recipients onClose={() => setIsComposing(false)} onChoose={(memberIds) => {
                        dispatch({type: 'create', id: crypto.randomUUID(), memberIds});
                        setIsComposing(false);
                    }} />
                ) : (
                    <header>
                        <button type="button" className="back" aria-label="Back to conversations" onClick={() => setShowsConversation(false)}><Icon name="back" /></button>
                        {conversation && <>
                            <Avatar memberIds={conversation.memberIds} size={36} />
                            <div className="who">
                                <h2>{getTitle(conversation)}</h2>
                                <p>{getPresence(conversation.memberIds)}</p>
                            </div>
                            <div className="actions">
                                <button type="button" disabled title="Nobody here can take a call" aria-label="Voice call"><Icon name="call" size={28} /></button>
                                <button type="button" disabled title="Nobody here can take a call" aria-label="Video call"><Icon name="video" size={28} /></button>
                                <button type="button" aria-label="Conversation information" aria-pressed={showsInfo} onClick={() => setShowsInfo(!showsInfo)}><Icon name="info" size={28} /></button>
                            </div>
                        </>}
                    </header>
                )}
                {conversation ? <>
                    <MessageList conversation={conversation} onReact={(messageId, reaction) => dispatch({type: 'react', id: conversation.id, messageId, reaction})} onDelete={(messageId) => dispatch({type: 'delete-message', id: conversation.id, messageId})} />
                    <Composer key={conversation.id} emoji={conversation.emoji} onSend={(text, image) => send(conversation.id, conversation.memberIds, text, image)} />
                </> : <p className="empty">Start a conversation with the pencil above the list.</p>}
            </main>
            {showsInfo && conversation && <InfoPanel conversation={conversation} onCustomize={(changes) => dispatch({type: 'customize', id: conversation.id, changes})} onClose={() => setShowsInfo(false)} onDelete={() => {
                dispatch({type: 'delete', id: conversation.id});
                setShowsInfo(false);
                setShowsConversation(false);
            }} />}
        </div>
    );
}
