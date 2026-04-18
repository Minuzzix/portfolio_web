import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import './App.css'

type Stat = {
  value: string
  label: string
}

type Skill = {
  name: string
  summary: string
}

type Experience = {
  company: string
  role: string
  duration: string
  summary: string
}

type Project = {
  title: string
  category: string
  summary: string
  stack: string
  impact: string
}

const stats: Stat[] = [
  { value: '01+', label: 'Years of professional mobile development experience' },
  { value: '04', label: 'Core tools across mobile and frontend delivery' },
  { value: '02', label: 'Portfolio projects currently highlighted' },
]

const skills: Skill[] = [
  {
    name: 'Flutter',
    summary:
      'Building cross-platform mobile applications with responsive UI, reusable components, and practical product workflows.',
  },
  {
    name: 'Java',
    summary:
      'Using Java for structured application logic, maintainable code organization, and a strong engineering foundation.',
  },
  {
    name: 'React / JavaScript',
    summary:
      'Creating interactive frontend experiences for dashboards, landing pages, and supporting web interfaces.',
  },
  {
    name: 'Bootstrap',
    summary:
      'Shipping responsive layouts efficiently with clean structure, fast iteration, and consistent visual balance.',
  },
]

const experiences: Experience[] = [
  {
    company: 'MMT',
    role: 'Mobile Developer',
    duration: '1 year and 4 months',
    summary:
      'Contributed to real-world mobile product development by building features, improving workflow-driven interfaces, and supporting stable app delivery in a production environment. The role strengthened my experience in mobile UI implementation, day-to-day collaboration, and shipping practical business-focused solutions.',
  },
]

const projects: Project[] = [
  {
    title: 'Distribution Management System',
    category: 'Mobile operations app',
    summary:
      'A Flutter-based mobile system designed to support distribution workflows, helping teams manage movement, coordination, and operational tasks from a mobile-first interface. The project focused on making routine work easier to follow, faster to complete, and clearer for users in the field.',
    stack: 'Flutter',
    impact: 'Built as a practical operations tool for smoother daily distribution management.',
  },
  {
    title: 'Warehouse Management System',
    category: 'Inventory workflow platform',
    summary:
      'A Flutter project built for warehouse-related workflows, with a focus on clearer inventory handling, process visibility, and task management inside operational environments. The goal was to turn complex warehouse activity into a simpler and more usable mobile experience.',
    stack: 'Flutter',
    impact: 'Focused on improving clarity, tracking, and coordination in warehouse operations.',
  },
]

const OrbitalScene = lazy(() => import('./components/OrbitalScene'))

function CursorTrail() {
  const trailCount = 12
  const [visible, setVisible] = useState(false)
  const [positions, setPositions] = useState(
    () => Array.from({ length: trailCount }, () => ({ x: -120, y: -120, angle: 0 })),
  )

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      return undefined
    }

    let animationFrame = 0
    const target = { x: -120, y: -120 }
    const points = Array.from({ length: trailCount }, () => ({ x: -120, y: -120, angle: 0 }))

    const animate = () => {
      points[0].x += (target.x - points[0].x) * 0.22
      points[0].y += (target.y - points[0].y) * 0.22
      points[0].angle = Math.atan2(target.y - points[0].y, target.x - points[0].x)

      for (let index = 1; index < points.length; index += 1) {
        points[index].x += (points[index - 1].x - points[index].x) * 0.2
        points[index].y += (points[index - 1].y - points[index].y) * 0.2
        points[index].angle = Math.atan2(
          points[index - 1].y - points[index].y,
          points[index - 1].x - points[index].x,
        )
      }

      setPositions(points.map((point) => ({ ...point })))
      animationFrame = window.requestAnimationFrame(animate)
    }

    const handlePointerMove = (event: PointerEvent) => {
      target.x = event.clientX
      target.y = event.clientY
      setVisible(true)
    }

    const handlePointerLeave = () => {
      setVisible(false)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerleave', handlePointerLeave)
    animationFrame = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div className={`cursor-trail ${visible ? 'is-visible' : ''}`} aria-hidden="true">
      {positions.map((position, index) => (
        <span
          className={`cursor-trail-dot ${index === 0 ? 'is-head' : 'is-tail'}`}
          key={index}
          style={
            {
              '--trail-x': `${position.x}px`,
              '--trail-y': `${position.y}px`,
              '--trail-scale': `${index === 0 ? 1 : 1 - index * 0.06}`,
              '--trail-opacity': `${index === 0 ? 0.98 : 0.7 - index * 0.05}`,
              '--trail-angle': `${position.angle}rad`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

function App() {
  const heroVisualRef = useRef<HTMLDivElement>(null)
  const [performanceSample, setPerformanceSample] = useState({
    fps: 60,
    frameTime: 16.7,
    drawCalls: 0,
    triangles: 0,
  })

  const handleHeroPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const normalizedX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
    const normalizedY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2

    heroVisualRef.current?.style.setProperty('--cursor-x', normalizedX.toFixed(3))
    heroVisualRef.current?.style.setProperty('--cursor-y', normalizedY.toFixed(3))
  }

  const resetHeroPointer = () => {
    heroVisualRef.current?.style.setProperty('--cursor-x', '0')
    heroVisualRef.current?.style.setProperty('--cursor-y', '0')
  }

  return (
    <div className="site-shell">
      <CursorTrail />
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />

      <header className="topbar">
        <a className="brand" href="#hero" aria-label="Go to homepage">
          Minus
        </a>
        <nav className="topnav" aria-label="Primary">
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="hero">
          <div className="hero-copy">
            <motion.div
              className="profile-intro"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="profile-image-frame" aria-hidden="true">
                <div className="profile-image">M</div>
              </div>
              <div className="profile-intro-copy">
                <span>Minus</span>
                <strong>Mobile Developer</strong>
              </div>
            </motion.div>
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              Personal portfolio
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              Minus is a mobile developer building practical products with a creative 3D edge.
            </motion.h1>
            <motion.p
              className="lede"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              I focus on mobile development with Flutter and Java, while also exploring web
              interfaces with React, JavaScript, and Bootstrap to create experiences that feel
              modern, polished, and useful.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <a className="button button-primary" href="mailto:kpp1234@gmail.com">
                Contact Me
              </a>
              <a className="button button-secondary" href="/Minus-CV.txt" download>
                Download CV
              </a>
              <a className="button button-secondary" href="#projects">
                View Projects
              </a>
            </motion.div>
          </div>

          <motion.div
            className="hero-visual"
            ref={heroVisualRef}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={resetHeroPointer}
          >
            <div className="scene-frame" aria-hidden="true">
              <Suspense fallback={<div className="scene-fallback" />}>
                <OrbitalScene onPerformanceSample={setPerformanceSample} />
              </Suspense>
            </div>
            <div className="hero-card hero-card-top">
              <span>Role</span>
              <strong>Mobile Developer focused on Flutter-based app experiences</strong>
            </div>
            <div className="hero-card hero-card-bottom">
              <span>Studio vibe</span>
              <strong>Creative 3D portfolio with real work, skills, and product energy</strong>
            </div>
            <div className="hero-orbit hero-orbit-a" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-b" aria-hidden="true" />
          </motion.div>
        </section>

        <section className="stats-grid" aria-label="Highlights">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <strong>{stat.value}</strong>
              <p>{stat.label}</p>
            </article>
          ))}
        </section>

        <section className="section" id="projects">
          <div className="section-heading">
            <p className="eyebrow">Projects</p>
            <h2>Selected work built around mobile workflows and practical product use.</h2>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <p className="project-category">{project.category}</p>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <div className="project-meta">
                  <span>{project.stack}</span>
                  <span>{project.impact}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section split-section" id="skills">
          <div className="section-heading">
            <p className="eyebrow">Skills</p>
            <h2>Tools I use to design, build, and ship modern mobile and web experiences.</h2>
          </div>
          <div className="service-list">
            {skills.map((skill) => (
              <article className="service-card" key={skill.name}>
                <h3>{skill.name}</h3>
                <p>{skill.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="experience">
          <div className="section-heading">
            <p className="eyebrow">Experience</p>
            <h2>Professional experience that shaped my mobile product workflow.</h2>
          </div>
          <div className="project-grid">
            {experiences.map((experience) => (
              <article className="project-card" key={`${experience.company}-${experience.role}`}>
                <p className="project-category">{experience.duration}</p>
                <h3>
                  {experience.role} at {experience.company}
                </h3>
                <p>{experience.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="about-panel">
            <p className="eyebrow">About Me</p>
            <h2>I am Minus, a mobile developer who likes functional products with strong visual presence.</h2>
            <p>
              My main focus is mobile development, especially with Flutter, but I also enjoy
              working across web technologies when a project needs a more creative interface.
              I care about clean implementation, practical workflow thinking, and giving digital
              products a more memorable feel.
            </p>
          </div>
          <div className="about-note">
            <p>
              Currently highlighting Flutter, Java, React, JavaScript, and Bootstrap across real
              work experience and personal product projects.
            </p>
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="contact-card">
            <p className="eyebrow">Contact</p>
            <h2>Let&apos;s talk about mobile apps, product ideas, or creative development work.</h2>
            <p>
              If you want to collaborate, hire me, or discuss a project, send me an email and
              I&apos;ll get back to you.
            </p>
            <div className="contact-actions">
              <a className="button button-primary" href="mailto:pko24453@gmail.com">
                pko24453@gmail.com
              </a>
              <a className="button button-secondary" href="/Minus-CV.txt" download>
                Download CV
              </a>
            </div>
          </div>
        </section>
      </main>
      <div className="performance-dock">
        <button className="performance-launcher" type="button" aria-label="FPS">
          <span>FPS</span>
          <strong>{performanceSample.fps}</strong>
        </button>
      </div>
    </div>
  )
}

export default App
