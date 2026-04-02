import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

function findLastIndexAtOrBefore(values, target) {
  let left = 0
  let right = values.length - 1
  let answer = -1

  while (left <= right) {
    const mid = (left + right) >> 1
    if (values[mid] <= target) {
      answer = mid
      left = mid + 1
    } else {
      right = mid - 1
    }
  }

  return answer
}

function useCarScrollAnimation({
  sectionRef,trackRef,carWrapRef,carRef,trailRef,halfTriggerRef,letters,textVisibleCharCount,setVisibleBlockCount,setMetrics,
}) {
  const triggerVisibleRef = useRef(false)
  const visibleBlockCountRef = useRef(0)
  const runCompletedRef = useRef(false)
  const metricsRef = useRef({ revealed: -1, progress: -1, remaining: -1 })
  const activeHighlightIndexesRef = useRef([])
  const settleTriggeredRef = useRef(false)

  useEffect(() => {
    if (!halfTriggerRef.current) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        triggerVisibleRef.current = entry.isIntersecting
        if (!entry.isIntersecting) {
          visibleBlockCountRef.current = 0
          setVisibleBlockCount(0)
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(halfTriggerRef.current)
    return () => observer.disconnect()
  }, [halfTriggerRef, setVisibleBlockCount])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    if (!sectionRef.current || !trackRef.current || !carRef.current || !trailRef.current || !carWrapRef.current) {
      return undefined
    }

    const section = sectionRef.current
    const track = trackRef.current
    const carWrap = carWrapRef.current
    const car = carRef.current
    const trail = trailRef.current
    const letterNodes = gsap.utils.toArray('.value-letter', section)
    const valueAdd = section.querySelector('.value-add')
    if (!valueAdd) return undefined
    const carWidth = car.offsetWidth
    const roadWidth = track.offsetWidth
    const startX = -carWidth * 0.55
    const baseEndX = roadWidth + carWidth * 0.2
    const setTrailWidth = gsap.quickTo(trail, 'width', { duration: 0.18, ease: 'power2.out' })
    const setCarTilt = gsap.quickTo(car, 'rotation', { duration: 0.16, ease: 'power2.out' })
    const setCarY = gsap.quickTo(car, 'y', { duration: 0.2, ease: 'power2.out' })
    const setCarGlow = gsap.quickTo(car, 'filter', { duration: 0.2, ease: 'power1.out' })
    const letterCenters = []
    const visiblePrefixCounts = []
    let revealIndex = -1
    let prevProgress = 0
    let smoothVelocity = 0
    const remGap = -parseFloat(getComputedStyle(document.documentElement).fontSize || '16') * 4

    const clearActiveHighlight = () => {
      activeHighlightIndexesRef.current.forEach((idx) => {
        letterNodes[idx]?.classList.remove('is-active-highlight')
      })
      activeHighlightIndexesRef.current = []
    }

    const setLetterVisibility = (index, isVisible) => {
      const letter = letterNodes[index]
      gsap.set(letter, { opacity: isVisible ? 1 : 0 })
    }

    const measureLetters = () => {
      letterCenters.length = 0
      visiblePrefixCounts.length = 0
      const valueAddLeft = valueAdd.offsetLeft
      let visibleCount = 0
      letterNodes.forEach((letter, index) => {
        const center = valueAddLeft + letter.offsetLeft + letter.offsetWidth / 2
        letterCenters.push(center)
        if (letter.textContent?.trim()?.length) {
          visibleCount += 1
        }

        visiblePrefixCounts[index] = visibleCount
      })
    }

    const computeEndX = () => {
      const lastLetterCenter = letterCenters[letterCenters.length - 1] ?? roadWidth
      const requiredEndX = lastLetterCenter - carWidth * 0.16 + 24
      return Math.max(baseEndX, requiredEndX)
    }

    const findNearestVisibleCharIndex = (fromIndex) => {
      for (let i = fromIndex; i >= 0; i -= 1) {
        if (letterNodes[i]?.textContent?.trim()?.length) return i
      }
      return -1
    }

    const findPreviousVisibleCharIndex = (fromIndex) => {
      for (let i = fromIndex - 1; i >= 0; i -= 1) {
        if (letterNodes[i]?.textContent?.trim()?.length) return i
      }
      return -1
    }

    const applyRevealFromEdge = (revealEdgeLocal) => {
      const nextRevealIndex = findLastIndexAtOrBefore(letterCenters, revealEdgeLocal)
      if (nextRevealIndex !== revealIndex) {
        if (nextRevealIndex > revealIndex) {
          for (let i = revealIndex + 1; i <= nextRevealIndex; i += 1) {
            setLetterVisibility(i, true)
          }
        } else {
          for (let i = nextRevealIndex + 1; i <= revealIndex; i += 1) {
            setLetterVisibility(i, false)
          }
        }
        revealIndex = nextRevealIndex
      }
      return revealIndex >= 0 ? visiblePrefixCounts[revealIndex] : 0
    }

    const syncRevealToCurrentPosition = () => {
      const localCenterX = Number(gsap.getProperty(carWrap, 'x')) + carWidth / 2
      const revealEdgeLocal = localCenterX - remGap
      revealIndex = -1
      clearActiveHighlight()
      letterNodes.forEach((_, i) => setLetterVisibility(i, false))
      return applyRevealFromEdge(revealEdgeLocal)
    }

    gsap.set(carWrap, { x: startX })
    gsap.set(trail, { width: 0 })
    gsap.set(letterNodes, { opacity: 0 })
    gsap.set(car, { y: 0, rotation: 0, transformOrigin: '50% 65%' })
    measureLetters()
    syncRevealToCurrentPosition()
    const ctx = gsap.context(() => {
      const handleLayoutRefresh = () => {
        measureLetters()
        syncRevealToCurrentPosition()
      }
      window.addEventListener('resize', handleLayoutRefresh)
      ScrollTrigger.addEventListener('refreshInit', handleLayoutRefresh)
      const bobTween = gsap.to(car, {
        y: -4,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      const carTween = gsap.to(carWrap, {
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.2,
          pin: track,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        x: () => computeEndX(),
        ease: 'none',
        onUpdate: function updateReveal() {
          const progress = this.progress()
          const localCenterX = gsap.getProperty(carWrap, 'x') + carWidth / 2
          const rawVelocity = (this.progress() - prevProgress) * 220
          prevProgress = this.progress()

          smoothVelocity = 0.8 * smoothVelocity + 0.2 * rawVelocity

          if (!settleTriggeredRef.current) {
            setCarTilt(gsap.utils.clamp(-4, 4, smoothVelocity))
            setCarY(gsap.utils.clamp(-6, 6, Math.abs(smoothVelocity) * -0.9))
            setCarGlow(`drop-shadow(0 10px 14px rgba(0, 0, 0, 0.25)) brightness(${1 + Math.min(0.2, Math.abs(smoothVelocity) / 18)})`)
          }

          const revealEdge = localCenterX - remGap
          const revealedCount = applyRevealFromEdge(revealEdge)

          if (!runCompletedRef.current) {
            const first = findNearestVisibleCharIndex(revealIndex)
            const second = first >= 0 ? findPreviousVisibleCharIndex(first) : -1
            const nextIndexes = [first, second].filter((idx) => idx >= 0)
            const currentIndexes = activeHighlightIndexesRef.current
            const hasChanged =
              nextIndexes.length !== currentIndexes.length
              || nextIndexes.some((idx, i) => idx !== currentIndexes[i])

            if (hasChanged) {
              clearActiveHighlight()
              nextIndexes.forEach((idx) => letterNodes[idx].classList.add('is-active-highlight'))
              activeHighlightIndexesRef.current = nextIndexes
            }
          }

          const revealedPct = gsap.utils.clamp(0, 100, Math.round((revealedCount / textVisibleCharCount) * 100))
          const progressPct = gsap.utils.clamp(0, 100, Math.round(progress * 100))
          const remainingPct = Math.max(0, 100 - revealedPct)

          if (
            revealedPct !== metricsRef.current.revealed
            || progressPct !== metricsRef.current.progress
            || remainingPct !== metricsRef.current.remaining
          ) {
            metricsRef.current = { revealed: revealedPct, progress: progressPct, remaining: remainingPct }
            setMetrics(metricsRef.current)
          }

          let nextVisibleCount = 0

          if (triggerVisibleRef.current) {
            if (progress >= 1 / 3) nextVisibleCount = 1
            if (progress >= 2 / 3) nextVisibleCount = 2
            if (progress >= 0.98) nextVisibleCount = 3
          }

          if (nextVisibleCount !== visibleBlockCountRef.current) {
            visibleBlockCountRef.current = nextVisibleCount
            setVisibleBlockCount(nextVisibleCount)
          }

          if (progress >= 0.98 && !settleTriggeredRef.current) {
            settleTriggeredRef.current = true
            gsap.to(car, {
              y: 0,
              rotation: 0,
              duration: 0.2,
              ease: 'power2.out',
              overwrite: 'auto',
            })
          } else if (progress < 0.98 && settleTriggeredRef.current) {
            settleTriggeredRef.current = false
          }

          if (progress >= 0.995 && !runCompletedRef.current) {
            runCompletedRef.current = true
            track.classList.add('is-complete')
            clearActiveHighlight()
            bobTween.pause()
          } else if (progress < 0.995 && runCompletedRef.current) {
            runCompletedRef.current = false
            track.classList.remove('is-complete')
            bobTween.play()
          }

          setTrailWidth(gsap.utils.clamp(0, roadWidth, localCenterX + 12))
        },
      })

      return () => {
        window.removeEventListener('resize', handleLayoutRefresh)
        ScrollTrigger.removeEventListener('refreshInit', handleLayoutRefresh)
        clearActiveHighlight()
        bobTween.kill()
        carTween.kill()
      }
    }, section)

    return () => {
      ctx.revert()
    }
  }, [carRef, carWrapRef, halfTriggerRef, letters, sectionRef, setMetrics, setVisibleBlockCount, textVisibleCharCount, trackRef, trailRef])
}

export default useCarScrollAnimation
