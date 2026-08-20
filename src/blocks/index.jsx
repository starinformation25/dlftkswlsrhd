import { useEffect, useState } from 'react'
import Icon from '../icons.jsx'

/**
 * 블록 라이브러리.
 *
 * 화면은 이 블록들의 나열로만 만든다. spec.json의 각 항목이 블록 하나다.
 * 새 앱에서 이 파일과 blocks.css는 건드리지 않는 것이 원칙 —
 * 손대기 시작하면 앱마다 CSS를 다시 쓰던 예전 방식으로 돌아간다.
 *
 * 공통 옵션(모든 블록):
 *   title  섹션 제목
 *   more   섹션 우측 링크 텍스트
 *   to     클릭 시 이동할 화면 id
 */

/* ── 공통 래퍼 ─────────────────────────────── */
function Section({ title, more, onMore, children }) {
  if (!title && !more) return children
  return (
    <section className="section">
      {(title || more) && (
        <div className="section-head">
          {title ? <h2>{title}</h2> : <span />}
          {more && (
            <button className="more" onClick={onMore}>
              {more}
              <Icon name="chevronRight" size={13} />
            </button>
          )}
        </div>
      )}
      {children}
    </section>
  )
}

/** 이미지가 없으면 브랜드 톤 그라데이션으로 대체한다.
 *  목업 단계에서 실제 사진을 구하느라 시간 쓰지 않기 위한 장치. */
function Media({ src, alt = '', className = '' }) {
  if (!src) return <div className={`media media-ph ${className}`} />
  return <img className={`media ${className}`} src={src} alt={alt} loading="lazy" />
}

/* ── 1. hero — 상단 그라데이션 배너 ────────── */
function Hero({ greeting, title, desc, icon = 'sparkle', image, slides }) {
  const list = slides?.length ? slides : [{ greeting, title, desc, icon, image }]
  const [at, setAt] = useState(0)

  // 스크롤 위치로 현재 슬라이드를 판단한다. 캐러셀 라이브러리를 쓰지 않기 위함.
  const onScroll = (e) => {
    const w = e.currentTarget.clientWidth
    if (w) setAt(Math.round(e.currentTarget.scrollLeft / w))
  }

  return (
    <div className="hero">
      <div className="hero-track" onScroll={onScroll}>
        {list.map((s, i) => (
          <div className="hero-slide" key={i}>
            <div className="hero-copy">
              {s.greeting && <p className="hero-greeting">{s.greeting}</p>}
              {s.title && <p className="hero-title">{s.title}</p>}
              {s.desc && (
                <p className="hero-desc">
                  {(Array.isArray(s.desc) ? s.desc : [s.desc]).map((line, j) => (
                    <span key={j}>{line}</span>
                  ))}
                </p>
              )}
            </div>
            {s.image ? (
              <img className="hero-img" src={s.image} alt="" />
            ) : (
              <Icon name={s.icon || 'sparkle'} size={124} strokeWidth={1} className="hero-art" />
            )}
          </div>
        ))}
      </div>
      {list.length > 1 && (
        <div className="dots">
          {list.map((_, i) => (
            <span className={`dot${i === at ? ' is-active' : ''}`} key={i} />
          ))}
        </div>
      )}
    </div>
  )
}

/* ── 2. statGrid — 2열 지표 카드 ───────────── */
function StatGrid({ items = [], cols = 2, go }) {
  return (
    <div className="stat-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {items.map((it, i) => (
        <button
          className={`stat-card${it.fresh ? ' is-fresh' : ''}`}
          key={i}
          onClick={() => go(it.to)}
        >
          <span className="stat-label">
            {it.label}
            {it.icon && <Icon name={it.icon} size={15} className={`stat-icon tone-${it.tone || 'green'}`} />}
          </span>
          <span className="stat-value">
            {it.value}
            {it.unit && <em>{it.unit}</em>}
          </span>
          {it.caption && <span className="stat-caption">{it.caption}</span>}
        </button>
      ))}
    </div>
  )
}

/* ── 3. listRows — 아이콘 + 제목 + 설명 + 우측 ── */
function ListRows({ items = [], go }) {
  // toggle: true 항목의 스위치 상태. 초기값은 item.on
  const [switches, setSwitches] = useState(() => items.map((it) => !!it.on))
  const flip = (i) => setSwitches((s) => s.map((v, j) => (j === i ? !v : v)))

  return (
    <ul className="rows">
      {items.map((it, i) => (
        <li key={i}>
          <button className="row" onClick={() => (it.toggle ? flip(i) : go(it.to))}>
            {it.image && (
              <img className={`row-img${it.round ? ' is-round' : ''}`} src={it.image} alt="" loading="lazy" />
            )}
            {it.icon && (
              <span className={`row-icon tone-${it.tone || 'green'}`}>
                <Icon name={it.icon} size={17} />
              </span>
            )}
            <span className="row-body">
              <span className="row-title">{it.title}</span>
              {it.model && <span className="row-model">{it.model}</span>}
              {it.desc &&
                (Array.isArray(it.desc) ? it.desc : [it.desc]).map((line, j) => (
                  <span className="row-desc" key={j}>
                    {line}
                  </span>
                ))}
            </span>
            {it.toggle && (
              <span className={`switch${switches[i] ? ' is-on' : ''}`} role="switch" aria-checked={switches[i]}>
                <span className="knob" />
              </span>
            )}
            {!it.toggle && it.tag && <span className={`tag tone-${it.tagTone || 'green'}`}>{it.tag}</span>}
            {it.meta && <span className="row-meta">{it.meta}</span>}
            {it.to && <Icon name="chevronRight" size={15} className="row-chevron" />}
          </button>
        </li>
      ))}
    </ul>
  )
}

/* ── 4. meterRows — 라벨 + 수치 + 상태 뱃지 ──
   막대는 기본으로 그리지 않는다(시안 대부분이 수치+뱃지만 쓴다).
   막대가 필요한 앱에서만 "bar": true 를 준다. */
function MeterRows({ items = [], bar = false }) {
  return (
    <ul className="meters">
      {items.map((it, i) => (
        <li className="meter" key={i}>
          {it.icon && (
            <span className={`meter-icon tone-${it.tone || 'green'}`}>
              <Icon name={it.icon} size={15} />
            </span>
          )}
          <span className="meter-label">{it.label}</span>
          {bar && (
            <span className="meter-bar">
              <span className="meter-fill" style={{ width: `${Math.min(100, it.pct ?? 0)}%` }} />
            </span>
          )}
          <span className="meter-pct">
            {it.pct}
            {it.unit ?? '%'}
          </span>
          {it.tag && <span className={`tag tone-${it.tagTone || 'green'}`}>{it.tag}</span>}
        </li>
      ))}
    </ul>
  )
}

/* ── 5. gauge — 도넛 점수 ──────────────────── */
function Gauge({ value = 0, max = 100, unit, caption, sub, legend }) {
  const R = 42
  const C = 2 * Math.PI * R
  const ratio = Math.max(0, Math.min(1, value / max))

  return (
    <div className="gauge-card">
      <div className="gauge">
        <svg viewBox="0 0 100 100">
          <circle className="gauge-track" cx="50" cy="50" r={R} />
          {/* -90도 회전으로 12시 방향에서 시작하게 한다. */}
          <circle
            className="gauge-fill"
            cx="50"
            cy="50"
            r={R}
            strokeDasharray={`${C * ratio} ${C}`}
            transform="rotate(-90 50 50)"
          />
        </svg>
        <div className="gauge-num">
          <strong>{value}</strong>
          <em>{unit ?? `/${max}`}</em>
        </div>
      </div>
      {legend?.length > 0 && (
        <ul className="gauge-legend">
          {legend.map((l, i) => (
            <li key={i}>
              <span className={`legend-dot c-${l.color || 'sky'}`} />
              {l.label}
              <span className="val">{l.value}</span>
            </li>
          ))}
        </ul>
      )}
      {(caption || sub) && (
        <div className="gauge-copy">
          {caption && <p className="gauge-caption">{caption}</p>}
          {sub && <p className="gauge-sub">{sub}</p>}
        </div>
      )}
    </div>
  )
}

/* ── 6. stepper — 단계 진행 ────────────────── */
function Stepper({ steps = [], current = 0 }) {
  return (
    <ol className="stepper">
      {steps.map((s, i) => {
        const item = typeof s === 'string' ? { label: s } : s
        const state = i < current ? 'is-done' : i === current ? 'is-now' : ''
        return (
          <li className={`step ${state}`} key={i}>
            <span className="step-mark">
              {item.icon ? <Icon name={item.icon} size={14} /> : i < current ? <Icon name="check" size={13} /> : i + 1}
            </span>
            <span className="step-label">{item.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

/* ── 7. keyValue — 라벨-값 테이블 ──────────── */
function KeyValue({ rows = [] }) {
  return (
    <dl className="kv">
      {rows.map((r, i) => {
        const [k, v] = Array.isArray(r) ? r : [r.label, r.value]
        return (
          <div className="kv-row" key={i}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        )
      })}
    </dl>
  )
}

/* ── 8. mediaCard — 이미지 + 메타 + 진행바 ─── */
function MediaCard({ items = [], go }) {
  return (
    <div className="media-list">
      {items.map((it, i) => (
        <article className="media-card" key={i}>
          <Media src={it.image} alt={it.title} />
          <div className="media-body">
            {it.badge && <span className={`tag tone-${it.badgeTone || 'green'}`}>{it.badge}</span>}
            <h3>{it.title}</h3>
            {it.meta && <p className="media-meta">{it.meta}</p>}
            {it.steps?.length > 0 && <Stepper steps={it.steps} current={it.step ?? 0} />}
            {typeof it.progress === 'number' && (
              <div className="progress">
                <span style={{ width: `${Math.min(100, it.progress)}%` }} />
              </div>
            )}
            {it.footer && <p className="media-foot">{it.footer}</p>}
            {it.cta && (
              <button className="btn-ghost" onClick={() => go(it.cta.to)}>
                {it.cta.label}
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

/* ── 9. segmentTabs — 상단 분할 탭 ─────────── */
function SegmentTabs({ items = [], panels, go }) {
  const [at, setAt] = useState(0)
  return (
    <>
      <div className="segs" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((s, i) => (
          <button className={`seg${i === at ? ' is-active' : ''}`} key={i} onClick={() => setAt(i)}>
            {typeof s === 'string' ? s : s.label}
          </button>
        ))}
      </div>
      {/* panels가 있으면 활성 탭의 블록들을 아래에 렌더한다. 없으면 기존처럼 표시 전용. */}
      {panels?.[at]?.map((b, i) => (
        <Block spec={b} go={go} key={`${at}-${i}`} />
      ))}
    </>
  )
}

/* ── 10. lineChart — 추이 그래프 ───────────── */
function LineChart({ points = [], labels = [], label, note, delta, deltaUp = true }) {
  const W = 300
  const H = 96
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const span = max - min || 1

  // 값 배열을 그대로 좌표로 편다. 데이터 포인트가 1개뿐이면 가로 중앙에 찍는다.
  const xy = points.map((p, i) => [
    points.length > 1 ? (i / (points.length - 1)) * W : W / 2,
    H - ((p - min) / span) * (H - 12) - 6,
  ])
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} ${W},${H} 0,${H}`

  return (
    <div className="chart-card">
      {(label || delta || note) && (
        <div className="chart-head">
          {label && <span className="chart-label">{label}</span>}
          {note && <span className="chart-note">{note}</span>}
          {delta && (
            <span className={`chart-delta${deltaUp ? ' is-up' : ''}`}>
              <Icon name="arrowUp" size={13} />
              {delta}
            </span>
          )}
        </div>
      )}
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <polygon className="chart-area" points={area} />
        <polyline className="chart-line" points={line} />
        {xy.map(([x, y], i) => (
          <circle className="chart-dot" cx={x} cy={y} r="2.6" key={i} />
        ))}
      </svg>
      {labels.length > 0 && (
        <div className="chart-x">
          {labels.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── 11. iconGrid — 아이콘 메뉴 ────────────── */
function IconGrid({ items = [], cols = 3, go }) {
  return (
    <div className="icon-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {items.map((it, i) => (
        <button className="icon-cell" key={i} onClick={() => go(it.to)}>
          <span className={`icon-chip tone-${it.tone || 'green'}`}>
            <Icon name={it.icon} size={19} />
          </span>
          <span>{it.label}</span>
        </button>
      ))}
    </div>
  )
}

/* ── 12. tipCard — 이미지 + 문구 + CTA ─────── */
function TipCard({ text, sub, image, cta, go }) {
  return (
    <div className="tip-card">
      <div className="tip-body">
        {text && <p className="tip-text">{text}</p>}
        {sub && <p className="tip-sub">{sub}</p>}
      </div>
      <Media src={image} className="tip-img" />
      {cta && (
        <button className="btn-primary tip-cta" onClick={() => go(cta.to)}>
          {cta.label}
        </button>
      )}
    </div>
  )
}

/* ── 13. noteCard — 강조 카드 + 태그 ───────── */
function NoteCard({ name, tags = [], desc }) {
  return (
    <div className="note-card">
      {name && <strong className="note-name">{name}</strong>}
      {desc && <p className="note-desc">{desc}</p>}
      {tags.length > 0 && (
        <p className="note-tags">
          {tags.map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </p>
      )}
    </div>
  )
}

/* ── 14. cta — 버튼 ────────────────────────── */
function Cta({ label, to, icon, variant = 'primary', go }) {
  return (
    <button className={variant === 'ghost' ? 'btn-ghost' : 'btn-primary'} onClick={() => go(to)}>
      {icon && <Icon name={icon} size={17} />}
      {label}
    </button>
  )
}

/* ── 15. text — 자유 문단 ──────────────────── */
function Text({ body }) {
  const lines = Array.isArray(body) ? body : [body]
  return (
    <div className="text-block">
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
    </div>
  )
}

/* ── 16. loader — 단계 메시지 로딩 후 내용 공개 (일산진공 추가 블록) ──
   steps의 문구를 stepMs 간격으로 하나씩 진행하고, 끝나면 blocks를 렌더한다. */
function Loader({ steps = [], stepMs = 900, blocks = [], go }) {
  const [at, setAt] = useState(0)

  useEffect(() => {
    if (at >= steps.length) return
    const t = setTimeout(() => setAt((v) => v + 1), stepMs)
    return () => clearTimeout(t)
  }, [at, steps.length, stepMs])

  if (at >= steps.length) {
    return blocks.map((b, i) => <Block spec={b} go={go} key={i} />)
  }

  return (
    <div className="loader">
      <span className="spinner" />
      <ul className="loader-steps">
        {steps.map((s, i) => (
          <li key={i} className={i < at ? 'is-done' : i === at ? 'is-now' : ''}>
            <span className="loader-mark">{i < at ? <Icon name="check" size={13} /> : null}</span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ── 레지스트리 ────────────────────────────── */
const REGISTRY = {
  hero: Hero,
  statGrid: StatGrid,
  listRows: ListRows,
  meterRows: MeterRows,
  gauge: Gauge,
  stepper: Stepper,
  keyValue: KeyValue,
  mediaCard: MediaCard,
  segmentTabs: SegmentTabs,
  lineChart: LineChart,
  iconGrid: IconGrid,
  tipCard: TipCard,
  noteCard: NoteCard,
  cta: Cta,
  text: Text,
  loader: Loader,
}

export const BLOCK_TYPES = Object.keys(REGISTRY)

/** spec의 블록 하나를 렌더한다. 알 수 없는 type이면 화면에 눈에 띄게 표시해
 *  검수 때 바로 잡히도록 한다(조용히 사라지면 놓친다). */
export default function Block({ spec, go }) {
  const { type, title, more, ...props } = spec
  const Cmp = REGISTRY[type]

  if (!Cmp) {
    return <div className="block-missing">알 수 없는 블록: {type}</div>
  }

  // hero의 title은 섹션 제목이 아니라 배너 안 큰 글자다 — 빼가지 않고 그대로 넘긴다.
  if (type === 'hero') {
    return (
      <Section more={more} onMore={() => go(props.moreTo)}>
        <Cmp {...props} title={title} go={go} />
      </Section>
    )
  }

  return (
    <Section title={title} more={more} onMore={() => go(props.moreTo)}>
      <Cmp {...props} go={go} />
    </Section>
  )
}
