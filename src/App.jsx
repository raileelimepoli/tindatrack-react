import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="min-h-screen bg-app-background flex items-center justify-center p-6">
      <section className="w-full max-w-lg rounded-panel border border-app-border bg-white p-8 shadow-sm">
        <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark">
          WEBPROG Activity 6
        </span>

        <h1 className="mt-4 text-4xl font-bold text-brand-primary">
          TindaTrack
        </h1>

        <p className="mt-3 text-app-muted">
          React, Vite and Tailwind CSS development checkpoint.
        </p>

        <button
          type="button"
          onClick={() => setCount(count + 1)}
          className="mt-6 rounded-control bg-brand-primary px-5 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Test React State: {count}
        </button>
      </section>
    </main>
  )
}

export default App