import React from 'react'

function TrackScene({
  sectionRef,trackRef,trailRef,halfTriggerRef,letters,dynamicFontSize,visibleBlockCount,metrics,carWrapRef,carRef,carSrc
}) {
  return (
    <section className="section" ref={sectionRef}>
      <div className="track" ref={trackRef}>
        <div className="trail" ref={trailRef} />
        <div className="half-trigger" ref={halfTriggerRef} aria-hidden="true" />

        <div
          className="value-add"
          style={{ fontSize: dynamicFontSize }}
        >
            {letters.map((char, index) => (
            <span className="value-letter" key={`${char}-${index}`}>
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </div>

        <div className={`info-blocks is-step-${visibleBlockCount}`}>
          <article className="info-block info-top">
            <p className="info-metric-value">{metrics.revealed}%</p>
            <p className="info-metric-label">Text revealed</p>
          </article>

          <article className="info-block info-bottom-left">
            <p className="info-metric-value">{metrics.progress}%</p>
            <p className="info-metric-label">Scroll progress</p>
          </article>

          <article className="info-block info-bottom-right">
            <p className="info-metric-value">{metrics.remaining}%</p>
            <p className="info-metric-label">Text remaining</p>
          </article>
        </div>

        <div className="car-wrap" ref={carWrapRef}>
          <img ref={carRef} id="car" src={carSrc} alt="Car" />
        </div>
      </div>
    </section>
  )
}

export default TrackScene