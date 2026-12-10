# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + TypeScript + Three.js (no UI framework), static build. Hosted on GitHub Pages from the user-site repo `Vishwa173.github.io` (URL: https://vishwa173.github.io). Chosen by the user after comparing with Vercel and React/Next.

## Users

All four confirmed as primary:
- **Placement recruiters** (campus placements, Jul–Aug 2027): skim in under a minute for role, education, standout projects, contact.
- **Engineers and interviewers**: open the systems projects (Atlas, Hybrid Search Engine, downloader) and judge depth and code.
- **Microsoft team (PPO)**: the intern's team and managers looking him up during and after Summer 2027.
- **Club and open-source peers**: Delta Force members and other students.

## Product Purpose

Personal professional site for S Vishwa. It must make a strong, serious first impression (an impressive 3D-led design, explicitly not informal or unserious) and route each audience to proof: projects with real code, experience, and contact.

## Positioning

A systems-leaning engineer: building a replicated key-value store (Raft + LSM-tree) from the disk up, plus retrieval and concurrency projects, while shipping production web work for NIT Trichy's official dev club. Incoming Microsoft SWE intern.

## Capabilities and Constraints

- Single page with sections; must work on phones and low-end laptops; 3D must degrade gracefully and honour reduced motion.
- Content lives in one data file so the owner can add projects later (e.g. Faultline, planned Mar–May 2027; not to be shown until it exists).
- Zero cost: no paid services, fonts or assets.

## Evidence on Hand (confirmed facts only)

- **Name:** S Vishwa. B.Tech Computer Science and Engineering, NIT Tiruchirappalli, 2024–2028, currently pre-final (3rd) year. **CGPA must not be shown.**
- **Microsoft:** incoming Software Engineering Intern, Summer 2027.
- **Delta Force** (NIT Trichy's official programming club / central web team), Software Developer, Aug 2025 – present: Arcadia backend and frontend, DForms, Pragyan campus ambassador portal, Festember '26 frontend, RECAL scholarship portal (repos private).
- **Archimedis Digital**, Python Services Intern, June 2026: automated UI test suites with Python, Selenium WebDriver, Robot Framework; ML exposure.
- **Festember** (NIT Trichy cultural fest): Marketing Manager Sep 2025 – Sep 2026; Deputy Marketing Manager Mar 2025 – Sep 2025 (sponsorships, brand partnerships).
- Aaveg role intentionally excluded.
- **Projects (public repos under github.com/Vishwa173):**
  - Atlas (Go): replicated linearizable KV store. LSM storage engine built (WAL with torn-write recovery, skiplist memtable, SSTables, Bloom filters, manifest, iterators/snapshots, leveled compaction, fuzz + kill -9 crash tests). Raft, KV service and gRPC still to come. Must be labelled in progress.
  - Hybrid Search Engine (Python): FAISS dense + BM25 sparse, RRF fusion, CrossEncoder reranking. Repo: Enterprise-SearchEngine.
  - Multi-Threaded File Downloader (Go): adaptive chunk scheduling, worker pools, resumable checkpoints, SHA-256 verification.
  - Universal Ticket Booking (Node, React, PostgreSQL): real-time seat locking over WebSockets, Razorpay, RBAC.
  - CampusFlow (Spring Boot, React, MySQL, Elasticsearch): Google OAuth, JWT, search.
  - Timetable Generator (JS, graph colouring), repo 20-127-003-111.
  - Meet Clone (WebRTC), Collaborative Whiteboard, agar.io clone (Socket.IO).
  - Browser games with live links: Cyberscape (vishwa173.github.io/Cyberscape/), Titan's Circuit (vishwa173.github.io/Titans-Circuit/home/), Tic-Tac-Toe Bot (vishwa173.github.io/Tic-Tac-Toe-Bot/).
- **Skills (from GitHub profile):** Go, Python, Java, TypeScript, JavaScript, Bash; Node.js, Express, Spring, React, Tailwind, Vite; PostgreSQL, MySQL, Elasticsearch; Docker, Linux, Git, GitHub Actions.
- **Links:** GitHub https://github.com/Vishwa173 · LinkedIn https://www.linkedin.com/in/vishwa-s-042993340/ · Email vishwa.s1736@gmail.com.
- **Sourced wording (owner's own profiles, kept verbatim in spirit):**
  - "used by thousands of students": LinkedIn, Delta Force role description ("an impact of several thousands of students").
  - "one of India's premier cultural festivals": LinkedIn, Festember role description.
  - Interests "storage engines, distributed systems, information retrieval, LLM agents": GitHub profile README (`Exploring` field).
  - "A minimax bot that cannot be beaten": GitHub profile README ("A minimax bot you can't beat").
- **Absent, do not fabricate:** photo, resume PDF (button omitted until provided), awards, benchmarks/metrics for projects, testimonials, stars or user counts.

## Product Principles

1. Proof over adjectives: every claim links to code, a live demo, or a real role.
2. Serious first: the 3D impresses but never makes the page feel like a toy.
3. Thirty-second scan: role, school, Microsoft and top projects readable without scrolling far or waiting for 3D.
4. Honest status: in-progress work is labelled as such.

## Accessibility & Inclusion

WCAG AA contrast; full keyboard navigation; content readable with JS/WebGL off; `prefers-reduced-motion` stops 3D motion.
