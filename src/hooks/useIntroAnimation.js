import { useEffect } from 'react'
import gsap from 'gsap'

function useIntroAnimation(introRef, headlineRef) {
  useEffect(() => {
    if (!introRef.current || !headlineRef.current) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headlineRef.current,
        { autoAlpha: 0, y: 26, filter: 'blur(8px)' },
        {
          autoAlpha: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.95,
          ease: 'power3.out',
        },
      )

      gsap.fromTo(
        '.intro p, .intro .editor',
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out',
          stagger: 0.12,
          delay: 0.2,
        },
      )

      gsap.fromTo(
        '.headline-metrics .headline-metric',
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
          stagger: 0.09,
          delay: 0.24,
        },
      )
    }, introRef)

    return () => ctx.revert()
  }, [headlineRef, introRef])
}

export default useIntroAnimation
