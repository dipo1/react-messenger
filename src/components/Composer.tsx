import {type ChangeEvent, type KeyboardEvent, useRef, useState} from 'react';
import {shrinkPhoto} from '../photo';
import {Icon} from './Icon';

const EMOJI = ['😀', '😂', '😍', '😎', '🤔', '😢', '🙏', '👏', '💪', '🔥', '🎉', '❤️'];

export function Composer({emoji, onSend}: {emoji: string; onSend: (text: string, image?: string) => void}) {
    const [text, setText] = useState('');
    const [isPicking, setIsPicking] = useState(false);
    const [error, setError] = useState('');
    const chooser = useRef<HTMLInputElement>(null);
    const isEmpty = text.trim() === '';

    const send = () => {
        onSend(isEmpty ? emoji : text.trim());
        setText('');
        setIsPicking(false);
    };

    const sendPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        // The same photo can be chosen again.
        e.target.value = '';
        if (file) {
            try {
                onSend('', await shrinkPhoto(file));
                setError('');
            } catch {
                setError('That photo could not be read.');
            }
        }
    };

    const handleKey = (e: KeyboardEvent) => {
        // Enter also confirms a word in Japanese and other input methods, which must not send it.
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (!isEmpty) {
                send();
            }
        }
    };

    return (
        <form className="composer" onSubmit={(e) => {
            e.preventDefault();
            send();
        }}>
            <textarea rows={1} placeholder="Type a message..." aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={handleKey} />
            {error && <p role="alert">{error}</p>}
            <div className="emoji-button">
                <button type="button" aria-label="Choose an emoji" aria-expanded={isPicking} onClick={() => setIsPicking(!isPicking)}><Icon name="smile" /></button>
                {isPicking && (
                    <div className="picker">
                        {EMOJI.map((choice) => <button key={choice} type="button" onClick={() => setText(text + choice)}>{choice}</button>)}
                    </div>
                )}
            </div>
            <button type="button" className="photo-button" aria-label="Send a photo" onClick={() => chooser.current!.click()}><Icon name="photo" /></button>
            <input ref={chooser} type="file" accept="image/*" hidden onChange={sendPhoto} />
            <button type="submit" className="send" aria-label={isEmpty ? `Send ${emoji}` : 'Send'}>{isEmpty ? emoji : <span>SEND</span>}</button>
        </form>
    );
}
