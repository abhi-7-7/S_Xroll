import { useMemo, useRef, useState } from 'react'
import './App.css'
import IntroPanel from './components/IntroPanel'
import TrackScene from './components/TrackScene'
import useCarScrollAnimation from './hooks/useCarScrollAnimation'
import useIntroAnimation from './hooks/useIntroAnimation'
import useTrimmedCarImage from './hooks/useTrimmedCarImage'

const DEFAULT_TEXT = 'W E L C O M E I T Z F I Z Z'

function App() {
  const [text, setText] = useState(DEFAULT_TEXT)
  const [visibleBlockCount, setVisibleBlockCount] = useState(0)
  const [metrics, setMetrics] = useState({ revealed: 0, progress: 0, remaining: 100 })

  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const carWrapRef = useRef(null)
  const carRef = useRef(null)
  const trailRef = useRef(null)
  const introRef = useRef(null)
  const headlineRef = useRef(null)
  const halfTriggerRef = useRef(null)

  const letters = useMemo(() => text.split(''), [text])
  const textVisibleCharCount = useMemo(() => Math.max(1, text.replace(/\s/g, '').length), [text])
  const headlineMetrics = useMemo(() => {
    const length = textVisibleCharCount

    const layoutFit = Math.max(58, Math.min(96, Math.round(100 - Math.max(0, length - 12) * 2)))
    const readability = Math.max(62, Math.min(98, Math.round(92 - Math.max(0, length - 18) * 1.3)))
    const smoothFlow = Math.max(70, Math.min(99, Math.round(96 - Math.max(0, length - 24) * 0.6)))

    return [
      { value: `${layoutFit}%`, label: 'Layout fit' },
      { value: `${readability}%`, label: 'Readability' },
      { value: `${smoothFlow}%`, label: 'Smooth flow' },
    ]
  }, [textVisibleCharCount])
  const dynamicFontSize = useMemo(() => {
    const length = Math.max(1, textVisibleCharCount)
    if (length <= 10) return 'clamp(2.6rem, 9vw, 6rem)'
    if (length <= 20) return 'clamp(2.1rem, 7vw, 4.8rem)'
    if (length <= 32) return 'clamp(1.2rem, 4.2vw, 2.8rem)'
    if (length <= 48) return 'clamp(0.8rem, 2.4vw, 1.7rem)'
    return 'clamp(0.55rem, 1.6vw, 1.2rem)'
  }, [textVisibleCharCount])

  const { optimizedSrc: carSrc } = useTrimmedCarImage('/car.png', 16)

  useIntroAnimation(introRef, headlineRef)

  useCarScrollAnimation({
    sectionRef,trackRef,carWrapRef,carRef,trailRef,halfTriggerRef,letters,textVisibleCharCount,setVisibleBlockCount,setMetrics,
  })

  return (
    <main className="app">
      <IntroPanel
        introRef={introRef}
        headlineRef={headlineRef}
        text={text}
        setText={setText}
        headlineMetrics={headlineMetrics}
      />
      <TrackScene
        sectionRef={sectionRef}
        trackRef={trackRef}
        trailRef={trailRef}
        halfTriggerRef={halfTriggerRef}
        letters={letters}
        dynamicFontSize={dynamicFontSize}
        visibleBlockCount={visibleBlockCount}
        metrics={metrics}
        carWrapRef={carWrapRef}
        carRef={carRef}
        carSrc={carSrc}
      />
    </main>
  )
}

export default App
