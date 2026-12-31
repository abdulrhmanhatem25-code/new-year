import { useCallback, useEffect, useRef, useState } from 'react'
import { SITE_CONFIG } from './config'
import GalaxyBackground from './components/GalaxyBackground'
import SnowCanvas from './components/SnowCanvas'
import ChristmasLights from './components/ChristmasLights'
import AudioToggle from './components/AudioToggle'
import CountdownGate from './components/CountdownGate'
import LockScreen from './components/LockScreen'
import FireworksCanvas from './components/FireworksCanvas'
import HeroSection from './components/HeroSection'
import CounterSection from './components/CounterSection'
import LetterSection from './components/LetterSection'
import MemoriesSection from './components/MemoriesSection'
import ConstellationSection from './components/ConstellationSection'
import MusicPlayerSection from './components/MusicPlayerSection'

function isUnlockTimeReached(isoString) {
  const target = new Date(isoString).getTime()
  if (Number.isNaN(target)) return true
  return Date.now() >= target
}

export default function App() {
  const [siteOpen, setSiteOpen] = useState(() => isUnlockTimeReached(SITE_CONFIG.unlockAtISO))
  const [unlocked, setUnlocked] = useState(false)
  const [muted, setMuted] = useState(false)
  const [songPlaying, setSongPlaying] = useState(false)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [hasAmbient, setHasAmbient] = useState(true)
  const ambientRef = useRef(null)

  const handleCountdownComplete = useCallback(() => {
    setSiteOpen(true)
  }, [])

  const handleUnlock = useCallback(() => {
    setUnlocked(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const handleSongPlayState = useCallback((playing) => {
    setSongPlaying(playing)
  }, [])

  const handleVideoPlayState = useCallback((playing) => {
    setVideoPlaying(playing)
  }, [])

  // Manage optional ambient background music (/ambient.mp3)
  useEffect(() => {
    const audio = ambientRef.current
    if (!audio || !hasAmbient) return

    audio.volume = 0.28
    audio.muted = muted

    if (unlocked && !muted && !songPlaying && !videoPlaying) {
      audio.play().catch(() => {
        // Ignore autoplay restrictions until next user interaction
      })
    } else {
      audio.pause()
    }
  }, [unlocked, muted, songPlaying, videoPlaying, hasAmbient])

  return (
    <>
      <GalaxyBackground />
      <SnowCanvas />
      <ChristmasLights />

      <audio
        ref={ambientRef}
        src={SITE_CONFIG.song.ambientSrc}
        loop
        preload="none"
        onError={() => setHasAmbient(false)}
      />

      {unlocked && siteOpen && (
        <AudioToggle muted={muted} onToggle={() => setMuted((prev) => !prev)} />
      )}

      {!siteOpen ? (
        <CountdownGate
          targetISO={SITE_CONFIG.unlockAtISO}
          title={SITE_CONFIG.countdownTitle}
          subtitle={SITE_CONFIG.countdownSubtitle}
          partnerName={SITE_CONFIG.partnerName}
          onComplete={handleCountdownComplete}
        />
      ) : !unlocked ? (
        <LockScreen
          pin={SITE_CONFIG.pin}
          title={SITE_CONFIG.lockTitle}
          subtitle={SITE_CONFIG.lockSubtitle}
          wrongHint={SITE_CONFIG.lockWrongHint}
          onUnlock={handleUnlock}
        />
      ) : (
        <main className="app-shell">
          <FireworksCanvas active={unlocked} />

          <div className="story-container">
            <HeroSection
              dateLabel={SITE_CONFIG.heroDate}
              greetingPrefix={SITE_CONFIG.heroGreetingPrefix}
              partnerName={SITE_CONFIG.partnerName}
            />

            <CounterSection
              id="counter"
              title={SITE_CONFIG.counterTitle}
              subtitlePrefix={SITE_CONFIG.counterSubtitlePrefix}
              startDateISO={SITE_CONFIG.startDateISO}
              startDateDisplay={SITE_CONFIG.startDateDisplay}
            />

            <CounterSection
              id="engagement"
              variant="engagement"
              title={SITE_CONFIG.engagementTitle}
              subtitlePrefix={SITE_CONFIG.engagementSubtitlePrefix}
              startDateISO={SITE_CONFIG.engagementDateISO}
              startDateDisplay={SITE_CONFIG.engagementDateDisplay}
            />

            <CounterSection
              id="love-since"
              variant="timeless"
              title={SITE_CONFIG.loveSinceTitle}
              subtitlePrefix={SITE_CONFIG.loveSinceSubtitlePrefix}
              startDateISO={SITE_CONFIG.loveSinceDateISO}
              startDateDisplay={SITE_CONFIG.loveSinceDateDisplay}
            />

            <LetterSection
              title={SITE_CONFIG.letterTitle}
              paragraphs={SITE_CONFIG.letterParagraphs}
              signature={SITE_CONFIG.letterSignature}
            />

            <MemoriesSection
              title={SITE_CONFIG.memoriesTitle}
              subtitle={SITE_CONFIG.memoriesSubtitle}
              items={SITE_CONFIG.memories}
              onVideoPlayStateChange={handleVideoPlayState}
            />

            <ConstellationSection
              title={SITE_CONFIG.constellationTitle}
              subtitle={SITE_CONFIG.constellationSubtitle}
              completedSubtitle={SITE_CONFIG.constellationCompletedSubtitle}
              messages={SITE_CONFIG.starMessages}
            />

            <MusicPlayerSection
              sectionTitle={SITE_CONFIG.songTitleSection}
              song={SITE_CONFIG.song}
              globalMuted={muted}
              onSongPlayStateChange={handleSongPlayState}
            />
          </div>
        </main>
      )}
    </>
  )
}
