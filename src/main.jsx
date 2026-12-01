import React, { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BarChart3, ChevronDown, Clock3, Coffee, Info, MapPin, MessageSquare, Moon, Star, Sun, ThumbsUp, Utensils, Vote } from 'lucide-react'
import { camps, dishIndicators, feedbackDay, meals, seededFeedback, voteCount } from './data'
import './styles.css'

const navigation = [
  ['Menu', Utensils],
  ['Feedback', MessageSquare],
  ['Dashboard', BarChart3],
]
const mealIcons = { Breakfast: Coffee, Lunch: Sun, Dinner: Moon }
const storageKey = 'cookhouse-connect-v1'
const voteGuidance = 'Votes help inform menu planning. Nutrition and catering requirements still apply.'

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    return {
      camp: camps.includes(stored?.camp) ? stored.camp : camps[0],
      votes: stored?.votes && typeof stored.votes === 'object' ? stored.votes : {},
      feedback: Array.isArray(stored?.feedback) ? stored.feedback : [],
    }
  } catch {
    return { camp: camps[0], votes: {}, feedback: [] }
  }
}

function App() {
  const [data, setData] = useState(load)
  const [page, setPage] = useState('Menu')
  const [meal, setMeal] = useState('Lunch')
  const [status, setStatus] = useState('')
  const [storageError, setStorageError] = useState(false)
  const { camp, votes, feedback } = data
  const mainContent = useRef(null)
  const moveFocus = useRef(false)

  useLayoutEffect(() => {
    if (moveFocus.current) {
      mainContent.current?.querySelector('h1')?.focus()
      moveFocus.current = false
    }
  }, [page])

  function save(next) {
    setData(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function navigate(target) {
    moveFocus.current = target !== page
    setPage(target)
    setStatus('')
    window.scrollTo(0, 0)
  }

  const choiceKey = `${camp}/${meal}`
  function toggleVote(id, name) {
    const updated = votes[choiceKey] === id ? null : id
    save({ ...data, votes: { ...votes, [choiceKey]: updated } })
    setStatus(updated ? `Vote saved for ${name}.` : `Vote removed for ${name}.`)
  }

  function submitFeedback(entry) {
    save({ ...data, feedback: [{ ...entry, camp, day: feedbackDay(), id: crypto.randomUUID?.() ?? `feedback-${Date.now()}-${Math.random()}` }, ...feedback] })
    setStatus('Thanks for sharing your feedback.')
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <div className="shell header-inner">
          <button className="brand" onClick={() => navigate('Menu')} aria-label="Cookhouse Connect home">
            <span className="brand-icon"><Utensils size={21} /></span>
            <span>Cookhouse<span className="brand-accent"> Connect</span></span>
          </button>
          <nav className="navigation" aria-label="Main navigation">
            {navigation.map(([label, Icon]) => (
              <button key={label} onClick={() => navigate(label)} aria-current={page === label ? 'page' : undefined}>
                <Icon size={17} /> {label}
              </button>
            ))}
          </nav>
          <label className="camp-select">
            <MapPin size={16} />
            <select aria-label="Select camp" value={camp} onChange={event => {
              save({ ...data, camp: event.target.value })
              setStatus('')
            }}>
              {camps.map(name => <option key={name}>{name}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
      </header>
      <main className="shell" id="main-content" tabIndex={-1} ref={mainContent}>
        {storageError && <p role="alert" className="notice">Browser storage is unavailable. Changes will last until you reload this page.</p>}
        <div role="status" className="sr-only">{status}</div>
        {page === 'Menu' && (
          <>
            <section className="hero" aria-labelledby="menu-title">
              <div className="hero-text">
                <div className="hero-location"><MapPin size={15} /> {camp}</div>
                <h1 id="menu-title" tabIndex={-1}>Cookhouse menu</h1>
                <p>See what’s cooking and vote for your favourite dish.</p>
              </div>
            </section>
            <div className="meal-picker grid grid-cols-3" role="group" aria-label="Meal">
              {Object.entries(meals).map(([name, { time }]) => {
                const Icon = mealIcons[name]
                return (
                  <button key={name} aria-pressed={meal === name} onClick={() => { setMeal(name); setStatus('') }}>
                    <span className="meal-icon"><Icon size={21} /></span>
                    <span><strong>{name}</strong><small>{time}</small></span>
                  </button>
                )
              })}
            </div>
            <section aria-labelledby="dish-heading">
              <div className="section-head">
                <div>
                  <h2 id="dish-heading">{meal} menu</h2>
                  <p><Clock3 size={15} /> Serving {meals[meal].time}</p>
                </div>
                <span className="dish-count">{meals[meal].dishes.length} dishes</span>
              </div>
              <div className="notice nutrition-note">
                <Info size={20} aria-hidden="true" />
                <p>Nutrition values are illustrative estimates per serving. Dietary labels and allergens describe sample recipes. For actual meals, check ingredients and cross-contact with catering staff.</p>
              </div>
              <p className="vote-guidance">{voteGuidance}</p>
              <div className="dish-grid grid gap-4 md:grid-cols-3">
                {meals[meal].dishes.map(([id, name, description, energy, protein, carbs, fat, base], index) => {
                  const selected = votes[choiceKey] === id
                  const [dietary, allergens] = dishIndicators[id]
                  return (
                    <article className="card dish" key={id}>
                      <img
                        className="dish-photo"
                        src={new URL(`./assets/dishes/${id}.webp`, import.meta.url).href}
                        alt={`Illustrative photo of ${name}`}
                        width="512"
                        height="384"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                      <h3>{name}</h3>
                      <p className="description">{description}</p>
                      <div className="dish-indicators">
                        <p><span className="dietary-label">{dietary}</span></p>
                        <p><strong>Sample allergens</strong><br />{allergens}</p>
                      </div>
                      <dl className="nutrition">
                        {[[energy + ' kcal', 'Energy'], [protein + ' g', 'Protein'], [carbs + ' g', 'Carbs'], [fat + ' g', 'Fat']].map(([amount, label]) => (
                          <div key={label}><dt>{label}</dt><dd>{amount}</dd></div>
                        ))}
                      </dl>
                      <button className="vote-button" aria-pressed={selected} aria-label={`Vote for ${name}`} aria-describedby={`vote-count-${id}`} onClick={() => toggleVote(id, name)}>
                        <ThumbsUp size={16} /> {selected ? 'Voted' : 'Vote'}
                        <span id={`vote-count-${id}`}>{voteCount(base, camp, index) + Number(selected)}<span className="sr-only"> votes</span></span>
                      </button>
                    </article>
                  )
                })}
              </div>
            </section>
            <div className="feedback-callout">
              <span className="dish-icon"><MessageSquare size={21} /></span>
              <div><strong>How was your meal?</strong><p>Share a rating and tell us what you thought.</p></div>
              <button className="secondary" onClick={() => navigate('Feedback')}>Give feedback</button>
            </div>
          </>
        )}
        {page === 'Feedback' && <Feedback key={camp} camp={camp} meal={meal} onSubmit={submitFeedback} status={status} />}
        {page === 'Dashboard' && <Dashboard camp={camp} votes={votes} feedback={feedback} />}
        <footer>Cookhouse Connect <span>·</span> Prototype with synthetic sample data</footer>
      </main>
    </>
  )
}

function Feedback({ camp, meal, onSubmit, status }) {
  const [selectedMeal, setSelectedMeal] = useState(meal)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState(false)

  function submit(event) {
    event.preventDefault()
    if (!rating) {
      setError(true)
      return
    }
    onSubmit({ meal: selectedMeal, rating, comment: comment.trim() })
    setRating(0)
    setComment('')
  }

  return (
    <section className="page-section">
      <div className="page-heading"><h1 tabIndex={-1}>Meal feedback</h1><p>Try a sample rating for {camp}. Use fictional details in any comments.</p></div>
      <form className="card form-card" onSubmit={submit}>
        <label className="field">Meal
          <select value={selectedMeal} onChange={event => setSelectedMeal(event.target.value)}>
            {Object.keys(meals).map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <fieldset aria-describedby={error ? 'rating-error' : 'rating-hint'}>
          <legend>Overall rating (required)</legend>
          <p className="rating-hint" id="rating-hint">Choose 1 to 5 stars.</p>
          <div className="stars">
            {[1, 2, 3, 4, 5].map(value => (
              <label key={value} className={value <= rating ? 'lit' : ''}>
                <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => { setRating(value); setError(false) }} aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} />
                <Star size={29} />
              </label>
            ))}
            {rating > 0 && <span aria-hidden="true">{rating} of 5</span>}
          </div>
          {error && <p id="rating-error" role="alert" className="error">Choose a star rating before submitting.</p>}
        </fieldset>
        <label className="field">Comments <span>(optional)</span>
          <textarea value={comment} maxLength={500} rows={5} placeholder="What went well? What could improve?" onChange={event => setComment(event.target.value)} />
        </label>
        <button className="primary" type="submit">Submit feedback</button>
        {status && <p className="success">{status}</p>}
      </form>
    </section>
  )
}

function Dashboard({ camp, votes, feedback }) {
  const entries = [...feedback.filter(entry => entry.camp === camp), ...seededFeedback(camp)]
  const totalRatings = entries.length
  const average = entries.reduce((sum, entry) => sum + entry.rating, 0) / totalRatings
  const totals = Object.entries(meals).map(([name, { dishes }]) => ({
    name,
    count: dishes.reduce((sum, dish, index) => sum + voteCount(dish[7], camp, index) + Number(votes[`${camp}/${name}`] === dish[0]), 0),
  }))
  const counts = [5, 4, 3, 2, 1].map(rating => [rating, entries.filter(entry => entry.rating === rating).length])
  const comments = entries.filter(entry => entry.comment)
  const sampleCount = entries.filter(entry => entry.sample).length
  const highRatings = counts[0][1] + counts[1][1]

  return (
    <section className="page-section">
      <div className="page-heading"><h1 tabIndex={-1}>Dashboard</h1><p>{camp} · Sample data and your activity in this browser</p></div>
      <div className="stats grid gap-4 sm:grid-cols-3">
        {[
          ['Total votes', totals.reduce((sum, item) => sum + item.count, 0), Vote],
          ['Average rating', `${average.toFixed(1)} / 5`, Star],
          ['Feedback responses', totalRatings, MessageSquare],
        ].map(([label, value, Icon]) => (
          <div className="card stat" key={label}><Icon size={20} /><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <section className="card chart" aria-labelledby="feedback-summary">
        <h2 id="feedback-summary">Feedback summary</h2>
        <p>{highRatings} of {totalRatings} responses rated meals 4 or 5 stars. {comments.length} included a written comment.</p>
        <p className="summary-source">{sampleCount} sample responses · {totalRatings - sampleCount} from this browser</p>
      </section>
      <div className="charts grid gap-4 md:grid-cols-2">
        <section className="card chart">
          <h2>Votes by meal</h2>
          <p className="vote-guidance">{voteGuidance}</p>
          {totals.map(({ name, count }) => <Bar key={name} label={name} value={count} max={Math.max(...totals.map(item => item.count))} />)}
        </section>
        <section className="card chart">
          <h2>Rating distribution</h2>
          {counts.map(([rating, count]) => <Bar key={rating} label={`${rating} ${rating === 1 ? 'star' : 'stars'}`} value={count} max={totalRatings} />)}
        </section>
      </div>
      <section className="card chart">
        <h2>Feedback over the last 7 days</h2>
        {Array.from({ length: 7 }, (_, index) => feedbackDay(6 - index)).map(day => (
          <Bar key={day} label={new Intl.DateTimeFormat('en-SG', {
            day: 'numeric', month: 'short', timeZone: 'Asia/Singapore',
          }).format(new Date(day))} value={entries.filter(entry => entry.day === day).length} max={totalRatings} />
        ))}
      </section>
      <section className="card chart">
        <h2>Feedback by meal</h2>
        {Object.keys(meals).map(name => {
          const ratings = entries.filter(entry => entry.meal === name)
          const mean = ratings.reduce((sum, entry) => sum + entry.rating, 0) / ratings.length
          return <div className="meal-summary" key={name}><strong>{name}</strong><span>{mean.toFixed(1)} / 5 · {ratings.length} {ratings.length === 1 ? 'response' : 'responses'}</span></div>
        })}
      </section>
      <section className="card chart">
        <h2>Recent comments</h2>
        {comments.slice(0, 6).map(entry => (
          <article className="comment" key={entry.id}>
            <span>{entry.meal} · {entry.rating}/5 · {entry.sample ? 'Sample' : 'Your feedback'}</span>
            <p>{entry.comment}</p>
          </article>
        ))}
      </section>
    </section>
  )
}

function Bar({ label, value, max }) {
  return (
    <div className="bar-row">
      <div><span>{label}</span><strong>{value}</strong></div>
      <div className="bar-track" aria-hidden="true"><div style={{ width: `${value / max * 100}%` }} /></div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
