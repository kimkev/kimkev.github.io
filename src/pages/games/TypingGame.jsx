import { useEffect, useRef, useState } from 'react';

import ProjectHeader from '../../components/ProjectHeader';
import { PASSAGES } from '../../data/passages';
import './TypingGame.css';

const DURATIONS = [15, 30, 60];

const pickPassage = (exclude) => {
  const pool = PASSAGES.filter((item) => item !== exclude);
  const source = pool.length ? pool : PASSAGES;
  return source[Math.floor(Math.random() * source.length)];
};

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

const countMatching = (typedText, targetText) => {
  let matches = 0;
  for (let index = 0; index < typedText.length; index += 1) {
    if (typedText[index] === targetText[index]) matches += 1;
  }
  return matches;
};

const TypingGame = () => {
  const [duration, setDuration] = useState(30);
  const [passage, setPassage] = useState(() => pickPassage());
  const [typed, setTyped] = useState('');
  const [completed, setCompleted] = useState({ chars: 0, correct: 0, words: 0 });
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          setIsRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning) inputRef.current?.focus();
  }, [isRunning]);

  const startGame = () => {
    setPassage(pickPassage());
    setTyped('');
    setCompleted({ chars: 0, correct: 0, words: 0 });
    setTimeLeft(duration);
    setIsRunning(true);
  };

  const resetGame = () => {
    setTyped('');
    setCompleted({ chars: 0, correct: 0, words: 0 });
    setTimeLeft(duration);
    setIsRunning(false);
  };

  const changeDuration = (nextDuration) => {
    setDuration(nextDuration);
    setTyped('');
    setCompleted({ chars: 0, correct: 0, words: 0 });
    setTimeLeft(nextDuration);
    setIsRunning(false);
  };

  const handleTyping = (event) => {
    if (finished) return;

    let value = event.target.value;
    let currentPassage = passage;
    let nextCompleted = completed;

    if (!isRunning) setIsRunning(true);

    while (value.length >= currentPassage.length) {
      nextCompleted = {
        chars: nextCompleted.chars + currentPassage.length,
        correct: nextCompleted.correct + countMatching(value, currentPassage),
        words: nextCompleted.words + countWords(currentPassage),
      };
      value = value.slice(currentPassage.length);
      currentPassage = pickPassage(currentPassage);
    }

    if (nextCompleted !== completed) {
      setCompleted(nextCompleted);
      setPassage(currentPassage);
    }
    setTyped(value);
  };

  const elapsedSeconds = duration - timeLeft;
  const wordsTyped = completed.words + countWords(typed);
  const wpm = elapsedSeconds > 0 ? Math.round(wordsTyped / (elapsedSeconds / 60)) : 0;
  const finished = timeLeft === 0;

  const typedCharacters = completed.chars + typed.length;
  const correctCharacters = completed.correct + countMatching(typed, passage);
  const accuracy = typedCharacters ? Math.round((correctCharacters / typedCharacters) * 100) : 100;

  return (
    <div className="container container-typinggame">
      <ProjectHeader
        title="Typing test"
        description={`Type the passage below. You have ${duration} seconds — speed and accuracy update live.`}
        tags={['Timers', 'Refs']}
        source="https://github.com/kimkev/kimkev.github.io/blob/master/src/pages/games/TypingGame.jsx"
      />

      <div className="typing-durations" role="group" aria-label="Test length">
        {DURATIONS.map((seconds) => (
          <button
            key={seconds}
            type="button"
            aria-pressed={duration === seconds}
            onClick={() => changeDuration(seconds)}
            disabled={isRunning}
          >
            {seconds}s
          </button>
        ))}
      </div>

      <p id="typing-passage" className="visually-hidden">
        {passage}
      </p>

      <div className="randomText" aria-hidden="true">
        {passage.split('').map((character, index) => {
          let stateClass = 'pending';
          if (index < typed.length) {
            stateClass = typed[index] === character ? 'correct' : 'incorrect';
          }

          return (
            <span
              key={`${index}-${character}`}
              className={`${stateClass}${index === typed.length ? ' current' : ''}`}
            >
              {character}
            </span>
          );
        })}
      </div>

      <label className="visually-hidden" htmlFor="typing-input">
        Type the passage here
      </label>
      <textarea
        id="typing-input"
        className="input"
        ref={inputRef}
        rows={2}
        value={typed}
        onChange={handleTyping}
        disabled={finished}
        placeholder={isRunning || typed ? '' : 'Start typing to begin'}
        aria-describedby="typing-passage"
        autoComplete="off"
        spellCheck="false"
        autoFocus
      />

      {finished ? (
        <div className="typing-result-card" role="status">
          <h2>Time&apos;s up</h2>
          <p className="typing-result-score">
            {wpm} WPM · {accuracy}% accuracy
          </p>
          <p className="typing-result-detail">
            You typed {wordsTyped} {wordsTyped === 1 ? 'word' : 'words'} in {duration} seconds.
          </p>
        </div>
      ) : (
        <div className="typing-stats">
          <span>Time: {timeLeft}s</span>
          <span>WPM: {wpm}</span>
          <span>Accuracy: {accuracy}%</span>
        </div>
      )}

      <div className="buttons">
        <button type="button" onClick={startGame} disabled={isRunning}>
          {finished ? 'Start again' : 'Start'}
        </button>
        <button type="button" className="button-quiet" onClick={resetGame}>
          Reset
        </button>
      </div>
    </div>
  );
};

export default TypingGame;
