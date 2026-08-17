import { useState } from 'react'

interface Category {
  id: string
  title: string
  subtitle: string
  tag: string
  count: string
  image: string
  icon: JSX.Element
  accent: string
}

function SnowflakeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="22"/>
      <path d="m17 7-5-5-5 5"/>
      <path d="m17 17-5 5-5-5"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="m7 7-5 5 5 5"/>
      <path d="m17 7 5 5-5 5"/>
    </svg>
  )
}

function ZapIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )
}

function DropletIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
    </svg>
  )
}

function MountainIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8 3 4 8 5-5 5 15H2L8 3z"/>
    </svg>
  )
}

const CATEGORIES: Category[] = [
  {
    id: 'fashion',
    title: 'Fashion & Clothing',
    subtitle: 'Curated streetwear & editorial looks',
    tag: 'NEW ARRIVALS',
    count: '2,400+ styles',
    image: 'https://images.unsplash.com/photo-1761882376368-f65ef57181d5?w=700&h=400&fit=crop&auto=format',
    icon: <SnowflakeIcon />,
    accent: '#e8d5b0',
  },
  {
    id: 'electronics',
    title: 'Electronics',
    subtitle: 'Next-gen tech, zero compromise',
    tag: 'BEST SELLERS',
    count: '1,800+ products',
    image: 'https://images.unsplash.com/photo-1633329102202-eaa697179563?w=700&h=400&fit=crop&auto=format',
    icon: <ZapIcon />,
    accent: '#7eb8f7',
  },
  {
    id: 'home',
    title: 'Home & Living',
    subtitle: 'Spaces that feel like you',
    tag: 'TRENDING',
    count: '3,100+ items',
    image: 'https://images.unsplash.com/photo-1564078516393-cf04bd966897?w=700&h=400&fit=crop&auto=format',
    icon: <HomeIcon />,
    accent: '#d4b896',
  },
  {
    id: 'beauty',
    title: 'Beauty & Care',
    subtitle: 'Clean formulas, radiant results',
    tag: 'STAFF PICKS',
    count: '950+ products',
    image: 'https://images.unsplash.com/photo-1585328000852-779be6a6582b?w=700&h=400&fit=crop&auto=format',
    icon: <DropletIcon />,
    accent: '#b8d4b0',
  },
  {
    id: 'sports',
    title: 'Sports & Outdoors',
    subtitle: 'Gear built for the untamed',
    tag: 'EXPLORE',
    count: '1,200+ gear',
    image: 'https://images.unsplash.com/photo-1586022045497-31fcf76fa6cc?w=700&h=400&fit=crop&auto=format',
    icon: <MountainIcon />,
    accent: '#a8c4a0',
  },
]

export default function App() {
  const [activeId, setActiveId] = useState<string | null>('fashion')

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #111010 50%, #0d0c0b 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 32px',
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '56px' }}>
        <p style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '11px',
          letterSpacing: '0.2em',
          color: '#c8a96e',
          textTransform: 'uppercase',
          marginBottom: '16px',
          fontWeight: 500,
        }}>
          Shop by Category
        </p>
        <h1 style={{
          fontFamily: "'Fraunces', serif",
          fontSize: 'clamp(36px, 5vw, 60px)',
          fontWeight: 700,
          color: '#f0ede8',
          lineHeight: 1.05,
          margin: 0,
          letterSpacing: '-0.02em',
        }}>
          Discover Every World
        </h1>
        <p style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '16px',
          color: '#6b6560',
          marginTop: '14px',
          fontWeight: 300,
          letterSpacing: '0.01em',
        }}>
          Hover to explore each category
        </p>
      </div>

      {/* Card Grid */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: '14px',
          alignItems: 'stretch',
          height: '420px',
        }}
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeId === cat.id
          return (
            <div
              key={cat.id}
              onMouseEnter={() => setActiveId(cat.id)}
              onMouseLeave={() => setActiveId(null)}
              style={{
                position: 'relative',
                width: isActive ? '540px' : '96px',
                height: '420px',
                borderRadius: isActive ? '32px' : '50px',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'width 380ms cubic-bezier(0.4, 0, 0.2, 1), border-radius 380ms cubic-bezier(0.4, 0, 0.2, 1)',
                flexShrink: 0,
                border: `1px solid ${isActive ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)'}`,
              }}
            >
              {/* Background Image */}
              <img
                src={cat.image}
                alt={cat.title}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 500ms cubic-bezier(0.4, 0, 0.2, 1), filter 380ms ease',
                  transform: isActive ? 'scale(1.04)' : 'scale(1.12)',
                  filter: isActive ? 'brightness(0.8) saturate(1.1)' : 'brightness(0.5) saturate(0.7)',
                }}
              />

              {/* Dark gradient overlay — bottom */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: isActive
                    ? 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.4) 45%, transparent 100%)'
                    : 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)',
                  transition: 'opacity 380ms ease',
                }}
              />

              {/* Top tag — only on expanded */}
              <div
                style={{
                  position: 'absolute',
                  top: '20px',
                  left: '22px',
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'translateY(0)' : 'translateY(-8px)',
                  transition: 'opacity 300ms ease 80ms, transform 300ms ease 80ms',
                  pointerEvents: 'none',
                }}
              >
                <span style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.18em',
                  color: cat.accent,
                  background: 'rgba(0,0,0,0.45)',
                  border: `1px solid ${cat.accent}40`,
                  padding: '5px 11px',
                  borderRadius: '100px',
                  textTransform: 'uppercase',
                  backdropFilter: 'blur(8px)',
                }}>
                  {cat.tag}
                </span>
              </div>

              {/* Collapsed: vertical label */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%) rotate(-90deg)',
                  whiteSpace: 'nowrap',
                  opacity: isActive ? 0 : 1,
                  transition: 'opacity 200ms ease',
                  pointerEvents: 'none',
                }}
              >
                <span style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: '11px',
                  fontWeight: 500,
                  letterSpacing: '0.15em',
                  color: 'rgba(255,255,255,0.6)',
                  textTransform: 'uppercase',
                }}>
                  {cat.title}
                </span>
              </div>

              {/* Bottom content — expanded state */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '28px 26px',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-end',
                  gap: '16px',
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'translateY(0)' : 'translateY(16px)',
                  transition: 'opacity 320ms ease 60ms, transform 320ms ease 60ms',
                  pointerEvents: 'none',
                }}
              >
                {/* Circle icon */}
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    flexShrink: 0,
                  }}
                >
                  {cat.icon}
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '11px',
                    fontWeight: 500,
                    color: cat.accent,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    margin: '0 0 4px',
                  }}>
                    {cat.count}
                  </p>
                  <h2 style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: '22px',
                    fontWeight: 600,
                    color: '#ffffff',
                    margin: '0 0 4px',
                    lineHeight: 1.15,
                    letterSpacing: '-0.01em',
                  }}>
                    {cat.title}
                  </h2>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '13px',
                    fontWeight: 300,
                    color: 'rgba(255,255,255,0.65)',
                    margin: 0,
                    letterSpacing: '0.01em',
                  }}>
                    {cat.subtitle}
                  </p>
                </div>

                {/* Arrow CTA */}
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: cat.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#0a0a0a',
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </div>
              </div>

              {/* Collapsed: bottom icon */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '22px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  opacity: isActive ? 0 : 1,
                  transition: 'opacity 200ms ease',
                  pointerEvents: 'none',
                }}
              >
                {cat.icon}
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer note */}
      <p style={{
        fontFamily: "'Outfit', sans-serif",
        fontSize: '12px',
        color: '#3a3633',
        marginTop: '48px',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        fontWeight: 400,
      }}>
        5 curated worlds · Free shipping over $75
      </p>
    </div>
  )
}
