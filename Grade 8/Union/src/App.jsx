import React, { useState } from 'react';
import {
  narrateAchievement,
  narrateCompletion,
  setMuted,
  stopNarration,
} from './audio.js';
import { CORE_FEEDBACK_MESSAGES } from './data/feedbackData.js';
import { TopNav } from './components/TopNav.jsx';
import { IntroModal } from './stages/IntroPhase.jsx';
import { WonderPhase } from './stages/WonderPhase.jsx';
import { StoryPhase } from './stages/StoryPhase.jsx';
import { SimulatePhase } from './stages/SimulatePhase.jsx';
import { PracticeQuiz, PracticeWorldSelect } from './stages/PracticePhase.jsx';
import { CelebrationScreen, ReflectPhase } from './stages/ReflectPhase.jsx';

export function App() {
  const [phase, setPhase] = useState('intro');
  const [muted, setMutedState] = useState(false);
  const [xp, setXp] = useState(0);
  const [worldResults, setWorldResults] = useState(Array(10).fill(null));
  const [activeWorld, setActiveWorld] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [confidence, setConfidence] = useState(null);
  const [storySlideInfo, setStorySlideInfo] = useState(null);
  const [visitedMax, setVisitedMax] = useState({
    wonder: false,
    story: false,
    simulate: false,
  });

  const completed = {
    wonder: visitedMax.wonder || !['intro', 'wonder'].includes(phase),
    story: visitedMax.story || !['intro', 'wonder', 'story'].includes(phase),
    simulate: visitedMax.simulate || !['intro', 'wonder', 'story', 'simulate'].includes(phase),
    practice: worldResults.some((r) => r != null && r > 0),
    reflect: done,
  };

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);

  const toggleMute = () => {
    setMutedState((m) => {
      setMuted(!m);
      return !m;
    });
  };

  const resetProgress = () => {
    stopNarration(true);
    setXp(0);
    setWorldResults(Array(10).fill(null));
    setBestStreak(0);
    setDone(false);
    setConfidence(null);
    setStorySlideInfo(null);
    setActiveWorld(0);
    setVisitedMax({ wonder: false, story: false, simulate: false });
  };

  const reset = () => {
    resetProgress();
    setPhase('intro');
  };

  const goPhase = (key) => {
    stopNarration();
    setDone(false);
    if (key !== 'story') setStorySlideInfo(null);
    if (key === 'practice') {
      setPhase('practice-worlds');
    } else {
      setPhase(key);
    }
  };

  const finishQuiz = (idx, starsEarned) => {
    if (starsEarned != null) {
      setWorldResults((prev) => {
        const next = [...prev];
        next[idx] = Math.max(next[idx] || 0, starsEarned);
        return next;
      });
      setBestStreak((b) => Math.max(b, starsEarned));
      if (starsEarned > 0 && !muted) {
        if (idx === 9) {
          narrateAchievement(CORE_FEEDBACK_MESSAGES.achievement_boss_victory, true);
        } else {
          narrateCompletion(CORE_FEEDBACK_MESSAGES.completion_world_completed, true);
        }
      }
    }
    setPhase('practice-worlds');
  };

  return (
    <div className="app-container min-h-screen w-full">
      {phase !== 'intro' && (
        <TopNav
          phase={phase === 'practice-quiz' || phase === 'practice-worlds' ? 'practice' : phase}
          completed={completed}
          muted={muted}
          onToggleMute={toggleMute}
          onHome={() => {
            resetProgress();
            setPhase('intro');
          }}
          onGoPhase={goPhase}
          slideInfo={phase === 'story' ? storySlideInfo : null}
        />
      )}

      <main
        className={`flex-1 flex flex-col relative w-full ${
          phase !== 'intro'
            ? storySlideInfo
              ? 'pt-24 sm:pt-24 pb-4'
              : 'pt-16 sm:pt-20 pb-4'
            : ''
        }`}
      >
        {phase === 'intro' && (
          <IntroModal
            onBegin={() => {
              resetProgress();
              setPhase('wonder');
            }}
          />
        )}

        {phase === 'wonder' && (
          <WonderPhase
            muted={muted}
            onNext={() => {
              setVisitedMax((v) => ({ ...v, wonder: true }));
              setPhase('story');
            }}
          />
        )}

        {phase === 'story' && (
          <StoryPhase
            muted={muted}
            onSlideChange={(current, total) => setStorySlideInfo({ current, total })}
            onDone={() => {
              setVisitedMax((v) => ({ ...v, story: true }));
              setStorySlideInfo(null);
              setPhase('simulate');
            }}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase
            muted={muted}
            onNext={() => {
              setVisitedMax((v) => ({ ...v, simulate: true }));
              setPhase('practice-worlds');
            }}
          />
        )}

        {phase === 'practice-worlds' && !done && (
          <PracticeWorldSelect
            worldResults={worldResults}
            onPlay={(i) => {
              setActiveWorld(i);
              setPhase('practice-quiz');
            }}
            onGoReflect={() => setPhase('reflect')}
          />
        )}

        {phase === 'practice-quiz' && (
          <PracticeQuiz
            worldIndex={activeWorld}
            muted={muted}
            addXp={(n) => setXp((x) => x + n)}
            onFinish={finishQuiz}
          />
        )}

        {phase === 'reflect' && !done && (
          <ReflectPhase
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            worldResults={worldResults}
            muted={muted}
            onComplete={(conf) => {
              setConfidence(conf);
              setDone(true);
            }}
          />
        )}

        {done && (
          <CelebrationScreen
            xp={xp}
            stars={totalStars}
            confidence={confidence}
            onRestart={reset}
          />
        )}
      </main>
    </div>
  );
}
