import React, { useCallback, useEffect, useState } from 'react';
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
import {
  DEFAULT_PROGRESS,
  clearProgress,
  getSectionStatuses,
  hasAnyProgress,
  loadProgress,
  saveProgress,
} from './utils/progressManager.js';

export function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [muted, setMutedState] = useState(false);
  const [storySlideInfo, setStorySlideInfo] = useState(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const { phase, xp, bestStreak, activeWorld } = progress;
  const worldResults = progress.practice.worldResults;
  const done = Boolean(progress.reflect.submitted);
  const sectionStatuses = getSectionStatuses(progress);
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const anyProgress = hasAnyProgress(progress);

  const toggleMute = () => {
    setMutedState((m) => {
      setMuted(!m);
      return !m;
    });
  };

  const resetProgress = useCallback(() => {
    stopNarration(true);
    clearProgress();
    setStorySlideInfo(null);
    setProgress(DEFAULT_PROGRESS());
  }, []);

  const reset = useCallback(() => {
    resetProgress();
  }, [resetProgress]);

  const goPhase = useCallback((key) => {
    stopNarration();
    if (key !== 'story') setStorySlideInfo(null);
    setProgress((prev) => {
      const targetPhase = key === 'practice' ? 'practice-worlds' : key;
      const next = { ...prev, phase: targetPhase };
      if (key === 'wonder' && !prev.wonder.started) {
        next.wonder = { ...prev.wonder, started: true };
      } else if (key === 'story' && !prev.story.started) {
        next.story = { ...prev.story, started: true };
      } else if (key === 'simulate' && !prev.simulate.started) {
        next.simulate = { ...prev.simulate, started: true };
      } else if ((key === 'practice' || key === 'practice-worlds') && !prev.practice.started) {
        next.practice = { ...prev.practice, started: true };
      } else if (key === 'reflect') {
        next.reflect = { ...prev.reflect, started: true };
      }
      return next;
    });
  }, []);

  const handleWonderGuess = useCallback((questionId, optionIdx) => {
    setProgress((prev) => ({
      ...prev,
      wonder: {
        ...prev.wonder,
        started: true,
        guesses: { ...prev.wonder.guesses, [questionId]: optionIdx },
      },
    }));
  }, []);

  const handleViewStorySlide = useCallback((slideIndex) => {
    setProgress((prev) => {
      const alreadyViewed = prev.story.viewedSlides.includes(slideIndex);
      if (alreadyViewed && prev.story.started) return prev;
      return {
        ...prev,
        story: {
          ...prev.story,
          started: true,
          viewedSlides: alreadyViewed
            ? prev.story.viewedSlides
            : [...prev.story.viewedSlides, slideIndex],
        },
      };
    });
  }, []);

  const handleCompleteStory = useCallback(() => {
    setStorySlideInfo(null);
    setProgress((prev) => ({
      ...prev,
      phase: 'simulate',
      story: {
        ...prev.story,
        started: true,
        reachedEnd: true,
      },
      simulate: {
        ...prev.simulate,
        started: true,
      },
    }));
  }, []);

  const handleCompleteSimActivity = useCallback((actKey) => {
    setProgress((prev) => {
      if (prev.simulate.completedActivities[actKey]) return prev;
      return {
        ...prev,
        simulate: {
          ...prev.simulate,
          started: true,
          completedActivities: {
            ...prev.simulate.completedActivities,
            [actKey]: true,
          },
        },
      };
    });
  }, []);

  const finishQuiz = useCallback(
    (idx, starsEarned) => {
      if (starsEarned != null) {
        setProgress((prev) => {
          const nextWorlds = [...prev.practice.worldResults];
          nextWorlds[idx] = Math.max(nextWorlds[idx] || 0, starsEarned);
          return {
            ...prev,
            phase: 'practice-worlds',
            bestStreak: Math.max(prev.bestStreak, starsEarned),
            practice: {
              ...prev.practice,
              started: true,
              worldResults: nextWorlds,
            },
          };
        });
        if (starsEarned > 0 && !muted) {
          if (idx === 9) {
            narrateAchievement(CORE_FEEDBACK_MESSAGES.achievement_boss_victory, true);
          } else {
            narrateCompletion(CORE_FEEDBACK_MESSAGES.completion_world_completed, true);
          }
        }
      } else {
        setProgress((prev) => ({
          ...prev,
          phase: 'practice-worlds',
        }));
      }
    },
    [muted]
  );

  const handleUpdateReflect = useCallback((updater) => {
    setProgress((prev) => ({
      ...prev,
      reflect: typeof updater === 'function' ? updater(prev.reflect) : { ...prev.reflect, ...updater },
    }));
  }, []);

  return (
    <div className="app-container min-h-screen w-full">
      {phase !== 'intro' && (
        <TopNav
          phase={phase === 'practice-quiz' || phase === 'practice-worlds' ? 'practice' : phase}
          sectionStatuses={sectionStatuses}
          muted={muted}
          onToggleMute={toggleMute}
          onHome={() => {
            stopNarration();
            setStorySlideInfo(null);
            setProgress((prev) => ({ ...prev, phase: 'intro' }));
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
            hasSavedProgress={anyProgress}
            onBegin={() => goPhase('wonder')}
            onReset={resetProgress}
          />
        )}

        {phase === 'wonder' && (
          <WonderPhase
            muted={muted}
            guesses={progress.wonder.guesses}
            onSelectGuess={handleWonderGuess}
            onNext={() => goPhase('story')}
          />
        )}

        {phase === 'story' && (
          <StoryPhase
            muted={muted}
            viewedSlides={progress.story.viewedSlides}
            onViewSlide={handleViewStorySlide}
            onSlideChange={(current, total) => setStorySlideInfo({ current, total })}
            onDone={handleCompleteStory}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase
            muted={muted}
            completedActivities={progress.simulate.completedActivities}
            onCompleteActivity={handleCompleteSimActivity}
            onNext={() => goPhase('practice-worlds')}
          />
        )}

        {phase === 'practice-worlds' && (
          <PracticeWorldSelect
            worldResults={worldResults}
            onPlay={(i) =>
              setProgress((prev) => ({
                ...prev,
                activeWorld: i,
                phase: 'practice-quiz',
                practice: { ...prev.practice, started: true },
              }))
            }
            onGoReflect={() => goPhase('reflect')}
          />
        )}

        {phase === 'practice-quiz' && (
          <PracticeQuiz
            worldIndex={activeWorld}
            muted={muted}
            addXp={(n) => setProgress((prev) => ({ ...prev, xp: prev.xp + n }))}
            onFinish={finishQuiz}
          />
        )}

        {phase === 'reflect' && !done && (
          <ReflectPhase
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            worldResults={worldResults}
            reflectState={progress.reflect}
            onUpdateReflect={handleUpdateReflect}
            muted={muted}
            onComplete={(conf) =>
              setProgress((prev) => ({
                ...prev,
                reflect: {
                  ...prev.reflect,
                  started: true,
                  confidence: conf,
                  submitted: true,
                },
              }))
            }
          />
        )}

        {phase === 'reflect' && done && (
          <CelebrationScreen
            xp={xp}
            stars={totalStars}
            confidence={progress.reflect.confidence}
            onRestart={reset}
          />
        )}
      </main>
    </div>
  );
}
