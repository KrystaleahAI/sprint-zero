import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#fff', color: '#0a0a0a' }}>
      {/* Top nav */}
      <nav style={{
        maxWidth: 1200, margin: '0 auto', padding: '20px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ fontWeight: 700, fontSize: 20, letterSpacing: '-0.02em' }}>TimeRoutine</div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <a href="#features" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Features</a>
          <a href="#how-it-works" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>How it works</a>
          <Link to="/login" data-testid="nav-login" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Log in</Link>
          <Link to="/signup" data-testid="nav-signup" style={{
            background: '#4f46e5', color: '#fff', padding: '8px 16px',
            borderRadius: 6, textDecoration: 'none', fontSize: 14, fontWeight: 500
          }}>Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px 100px', textAlign: 'center' }}>
        <h1 style={{
          fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em',
          lineHeight: 1.1, margin: '0 0 20px', maxWidth: 700, marginLeft: 'auto', marginRight: 'auto'
        }}>
          Build routines you actually stick to
        </h1>
        <p style={{ fontSize: 20, color: '#555', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.5 }}>
          Create timed routines, follow step-by-step countdowns, and watch your streaks grow.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', alignItems: 'center' }}>
          <Link to="/signup" data-testid="hero-cta-signup" style={{
            background: 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff',
            padding: '14px 32px', borderRadius: 8, textDecoration: 'none',
            fontSize: 16, fontWeight: 600
          }}>
            Get started — it's free
          </Link>
          <Link to="/login" data-testid="hero-login" style={{
            color: '#4f46e5', textDecoration: 'none', fontSize: 14, fontWeight: 500
          }}>
            Log in
          </Link>
        </div>

        {/* Stylised UI mockup */}
        <div style={{
          maxWidth: 600, margin: '60px auto 0', background: '#f9fafb',
          borderRadius: 12, border: '1px solid #e5e7eb', padding: 24, textAlign: 'left'
        }}>
          <div style={{ fontSize: 12, color: '#999', marginBottom: 16, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Today — Monday
          </div>
          {[
            { icon: '\u{1F305}', name: 'Morning Routine', time: '07:00', tasks: 3, dur: '17 min', streak: 5 },
            { icon: '\u{1F3CB}\u{FE0F}', name: 'Workout', time: '12:00', tasks: 4, dur: '45 min', streak: 12 },
            { icon: '\u{1F319}', name: 'Evening Wind-down', time: '21:00', tasks: 4, dur: '30 min', streak: 3 }
          ].map((r, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '14px 16px', background: '#fff', borderRadius: 8,
              border: '1px solid #e5e7eb', marginBottom: i < 2 ? 8 : 0
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 24 }}>{r.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>{r.time} &middot; {r.tasks} tasks &middot; {r.dur}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 12, color: '#f59e0b', fontWeight: 600 }}>{r.streak} day streak</span>
                <div style={{
                  background: '#4f46e5', color: '#fff', padding: '6px 14px',
                  borderRadius: 6, fontSize: 12, fontWeight: 600
                }}>Start</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 60 }}>
          Everything you need, nothing you don't
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
          {[
            { icon: '\u{23F1}\u{FE0F}', title: 'Step-by-step timer', desc: 'Each task gets its own countdown. Auto-advance or tap through at your own pace.' },
            { icon: '\u{1F525}', title: 'Streak tracking', desc: 'See how many consecutive days you have completed each routine. Stay consistent.' },
            { icon: '\u{1F4C5}', title: 'Day-of-week scheduling', desc: 'Set which days each routine appears. Only see what matters today.' }
          ].map((f, i) => (
            <div key={i} style={{
              padding: 32, background: '#f9fafb', borderRadius: 12,
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" style={{ background: '#f9fafb', padding: '100px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 60 }}>
            How it works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
            {[
              { n: '1', title: 'Create a routine', desc: 'Give it a name, pick an emoji, set a start time, and choose which days of the week.' },
              { n: '2', title: 'Add timed tasks', desc: 'Add steps with durations — the app becomes your personal countdown coach.' },
              { n: '3', title: 'Run it and build streaks', desc: 'Tap start, follow the timer, and watch your consistency streak grow day by day.' }
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center', padding: 24 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', background: '#4f46e5', color: '#fff',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 700, marginBottom: 16
                }}>{s.n}</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: '#999', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: 32 }}>
          Trusted by teams at
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 48, flexWrap: 'wrap' }}>
          {['Northwind', 'Acme', 'Globex', 'Initech', 'Hooli'].map(c => (
            <span key={c} style={{ fontSize: 20, fontWeight: 700, color: '#d1d5db', letterSpacing: '-0.01em' }}>{c}</span>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ background: '#0a0a0a', padding: '100px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 42, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', marginBottom: 16 }}>
          Ready to build better habits?
        </h2>
        <p style={{ color: '#999', fontSize: 18, marginBottom: 40 }}>Start your first routine in under five minutes.</p>
        <Link to="/signup" data-testid="footer-cta-signup" style={{
          background: 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff',
          padding: '16px 36px', borderRadius: 8, textDecoration: 'none',
          fontSize: 16, fontWeight: 600, display: 'inline-block'
        }}>
          Get started
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 32, marginBottom: 40 }}>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#999', marginBottom: 16 }}>Product</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <a href="#features" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Features</a>
              <a href="#how-it-works" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>How it works</a>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Pricing</a>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#999', marginBottom: 16 }}>Company</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>About</a>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Blog</a>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Careers</a>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#999', marginBottom: 16 }}>Resources</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Documentation</a>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Support</a>
              <a href="#" style={{ color: '#555', textDecoration: 'none', fontSize: 14 }}>Privacy</a>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24, fontSize: 13, color: '#999' }}>
          &copy; {new Date().getFullYear()} TimeRoutine. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
