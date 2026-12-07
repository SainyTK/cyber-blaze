import { useEffect, useRef, useState } from 'preact/hooks';
import { actions } from '@/store';
import './PlayerNameField.css';

const NAME_MAX_LENGTH = 12;

interface PlayerNameFieldProps {
  localIndex: number;
  name: string;
}

export function PlayerNameField({ localIndex, name }: PlayerNameFieldProps) {
  const [draft, setDraft] = useState(name);
  const cancelled = useRef(false);
  useEffect(() => {
    setDraft(name);
  }, [name]);
  const finish = (value: string) => {
    const next = value.trim().toUpperCase();
    if (cancelled.current || next.length === 0 || next === name) {
      cancelled.current = false;
      setDraft(name);
      return;
    }
    setDraft(next);
    actions.setPlayerName(localIndex, next);
  };
  return (
    <input
      class="player-name-field"
      type="text"
      value={draft}
      maxLength={NAME_MAX_LENGTH}
      aria-label="NAME"
      data-nav="name"
      spellcheck={false}
      autocomplete="off"
      autocapitalize="characters"
      enterkeyhint="done"
      onInput={(event) => {
        setDraft(event.currentTarget.value);
      }}
      onBlur={(event) => {
        finish(event.currentTarget.value);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          cancelled.current = true;
          event.currentTarget.blur();
        }
        if (event.key === 'Enter') {
          event.currentTarget.blur();
        }
      }}
    />
  );
}
