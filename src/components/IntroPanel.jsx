import React from 'react'
function IntroPanel({ introRef, headlineRef, text, setText, headlineMetrics }) {
  return (
    <header className="intro" ref={introRef}>
      <h1 ref={headlineRef}>Scroll Car Reveal</h1>
      <p>Type your own text and scroll to animate the car across it.</p>

      <div className="headline-metrics" aria-label="Intro metrics">
        {headlineMetrics.map((metric) => (
          <p className="headline-metric" key={metric.label}>
            {metric.value} {metric.label}
          </p>
        ))}
      </div>

      <label className="editor" htmlFor="editable-text">
        Editable text
        <input
          id="editable-text"
          value={text}
          onChange={(e) => setText(e.target.value || ' ')}
          placeholder="Enter text"
        />
      </label>
    </header>
  )
}

export default IntroPanel