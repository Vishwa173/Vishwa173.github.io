// All site content lives here. Edit this file to add projects or roles.
// Every fact is sourced from GitHub (github.com/Vishwa173), LinkedIn, or the owner directly.

export const person = {
  name: 'S Vishwa',
  email: 'vishwa.s1736@gmail.com',
  github: 'https://github.com/Vishwa173',
  linkedin: 'https://www.linkedin.com/in/vishwa-s-042993340/',
  intro:
    'Computer Science undergraduate at NIT Trichy and incoming Software Engineering Intern at Microsoft for Summer 2027. I am building Atlas, a replicated key-value store in Go, from the disk up, and I ship production web work as a developer at Delta Force, the institute’s official programming club.',
};

export type Step = { label: string; done: boolean; commit?: string };

const atlasCommit = (sha: string) => `https://github.com/Vishwa173/Atlas/commit/${sha}`;

export const atlas = {
  repo: 'https://github.com/Vishwa173/Atlas',
  summary:
    'Designed as a cluster of three or five nodes that behaves like one key-value store: each node keeps its data in its own LSM-tree storage engine, Raft orders every write across the cluster, and clients talk to it over gRPC. The storage engine is built and crash-tested; consensus is next.',
  // built: true only where the code exists today; the rest are design targets.
  goals: [
    { name: 'Durable', text: 'Survives kill -9 and power loss through a checksummed write-ahead log and ordered fsync.', built: true },
    { name: 'Linearizable', text: 'Every operation takes effect at one instant, as if there were a single copy.', built: false },
    { name: 'Fault tolerant', text: 'A 2f + 1 cluster serves through f failures and never loses an acknowledged write.', built: false },
    { name: 'Exactly once', text: 'Retried client requests are deduplicated, so a Put never applies twice.', built: false },
  ],
  steps: [
    { label: 'Write-ahead log with torn-write recovery', done: true, commit: atlasCommit('14afdad7bd488dbfd1776d04896746e7f7eaf832') },
    { label: 'Internal keys and atomic write batches', done: true, commit: atlasCommit('fc3718372d706fcf8b9f5121dbb3650be0db3cc8') },
    { label: 'Skiplist MemTable', done: true, commit: atlasCommit('8e58ea8e1d091dbc9cf84db58053d68f87b57d62') },
    { label: 'Bloom filters', done: true, commit: atlasCommit('bae2ceedb0e96571b8d31be24b83050b15b2570a') },
    { label: 'SSTable writer and reader', done: true, commit: atlasCommit('188f92c1666339edb480c010d10109cffb4ebdfb') },
    { label: 'MANIFEST, flush and recovery', done: true, commit: atlasCommit('7196ace014df81cef89ae1ee3c13e5f8920e669f') },
    { label: 'Iterators and snapshots', done: true, commit: atlasCommit('bbc6f7703fb15896201a3f27970b196a124a0c94') },
    { label: 'Level-0 and multi-level compaction', done: true, commit: atlasCommit('621d461c3b8d18c8be20b04803922b7ee721513d') },
    { label: 'Fuzz targets and kill -9 crash test', done: true, commit: atlasCommit('3039c9a7096f38c71cd009e2477c8de5ab5108cb') },
    { label: 'Raft leader election', done: false },
    { label: 'Log replication and persistence', done: false },
    { label: 'KV service with client deduplication', done: false },
    { label: 'gRPC transport, multi-process cluster', done: false },
    { label: 'Linearizability checking under faults', done: false },
  ] satisfies Step[],
};

export type Project = {
  name: string;
  what: string;
  stack: string[];
  repo: string;
  live?: string;
};

const gh = (r: string) => `https://github.com/Vishwa173/${r}`;

export const projectGroups: { title: string; note: string; items: Project[] }[] = [
  {
    title: 'Systems',
    note: 'Concurrency, storage and retrieval',
    items: [
      {
        name: 'Hybrid Search Engine',
        what: 'Dense FAISS retrieval and sparse BM25 fused with Reciprocal Rank Fusion, then reranked by a CrossEncoder, with metadata filtering.',
        stack: ['Python', 'FAISS', 'SentenceTransformers'],
        repo: gh('Enterprise-SearchEngine'),
      },
      {
        name: 'Multi-Threaded Downloader',
        what: 'Segmented HTTP range downloads with adaptive chunk scheduling, worker pools, resumable checkpoints and SHA-256 verification.',
        stack: ['Go'],
        repo: gh('Multi-Threaded-File-Downloader'),
      },
      {
        name: 'Timetable Generator',
        what: 'Conflict-free university timetables and room assignment using graph colouring.',
        stack: ['JavaScript'],
        repo: gh('20-127-003-111'),
      },
    ],
  },
  {
    title: 'Full stack',
    note: 'Real-time products, end to end',
    items: [
      {
        name: 'Universal Ticket Booking',
        what: 'Movie, concert and rail booking with real-time seat locking over WebSockets, Razorpay payments and role-based access.',
        stack: ['Node', 'React', 'PostgreSQL'],
        repo: gh('Universal-Ticket-Booking-System'),
      },
      {
        name: 'CampusFlow',
        what: 'Campus event discovery with Google OAuth, JWT sessions and Elasticsearch-backed search.',
        stack: ['Spring Boot', 'React', 'MySQL', 'Elasticsearch'],
        repo: gh('Campus-Flow'),
      },
      {
        name: 'Meet Clone',
        what: 'Video meeting rooms over WebRTC with Socket.IO signalling.',
        stack: ['React', 'WebRTC', 'Socket.IO'],
        repo: gh('GmeetClone'),
      },
      {
        name: 'Collaborative Whiteboard',
        what: 'A shared canvas that syncs strokes live between users.',
        stack: ['Express', 'Socket.IO'],
        repo: gh('CollaborativeWhiteBoard'),
      },
      {
        name: 'agar.io',
        what: 'Multiplayer blob-eating game with a real-time game server.',
        stack: ['React', 'Express', 'Socket.IO'],
        repo: gh('agar.io'),
      },
    ],
  },
  {
    title: 'Games',
    note: 'Playable in the browser',
    items: [
      {
        name: 'Cyberscape',
        what: 'Top-down stealth game in a procedurally generated cyber-city: avoid surveillance towers, decrypt data shards.',
        stack: ['JavaScript', 'Canvas'],
        repo: gh('Cyberscape'),
        live: 'https://vishwa173.github.io/Cyberscape/',
      },
      {
        name: 'Titan’s Circuit',
        what: 'Two-player strategy on three hexagonal rings, with timers, power-ups and a bot opponent.',
        stack: ['JavaScript'],
        repo: gh('Titans-Circuit'),
        live: 'https://vishwa173.github.io/Titans-Circuit/home/',
      },
      {
        name: 'Tic-Tac-Toe Bot',
        what: 'A minimax bot that cannot be beaten.',
        stack: ['JavaScript'],
        repo: gh('Tic-Tac-Toe-Bot'),
        live: 'https://vishwa173.github.io/Tic-Tac-Toe-Bot/',
      },
    ],
  },
];

export type Role = {
  org: string;
  role: string;
  when: string;
  status?: 'incoming' | 'current';
  body: string;
  work?: string[];
};

export const experience: Role[] = [
  {
    org: 'Microsoft',
    role: 'Software Engineering Intern',
    when: 'Summer 2027',
    status: 'incoming',
    body: 'Incoming summer internship.',
  },
  {
    org: 'Delta Force, NIT Trichy',
    role: 'Software Developer',
    when: 'Aug 2025 – present',
    status: 'current',
    body: 'The institute’s official programming club and central web team. I build and maintain institute websites and the games and platforms behind its festivals, used by thousands of students.',
    work: ['Arcadia backend and frontend', 'DForms', 'Pragyan campus ambassador portal', 'Festember ’26 frontend', 'RECAL scholarship portal'],
  },
  {
    org: 'Archimedis Digital',
    role: 'Python Services Intern',
    when: 'Jun 2026',
    body: 'Built automated UI test suites with Python, Selenium WebDriver and Robot Framework, using XPath and CSS locator strategies to make browser automation reliable. Studied supervised and unsupervised learning, model evaluation and feature engineering.',
  },
  {
    org: 'Festember, NIT Trichy',
    role: 'Marketing Manager',
    when: 'Mar 2025 – Sep 2026',
    body: 'Secured sponsorships and brand partnerships for one of India’s premier cultural festivals. Deputy Marketing Manager from Mar 2025, Marketing Manager from Sep 2025.',
  },
];

export const toolkit: [string, string[]][] = [
  ['Languages', ['Go', 'Python', 'Java', 'TypeScript', 'JavaScript', 'Bash']],
  ['Backend and web', ['Node.js', 'Express', 'Spring Boot', 'React', 'Tailwind', 'Vite']],
  ['Data', ['PostgreSQL', 'MySQL', 'Elasticsearch', 'FAISS']],
  ['Infrastructure', ['Docker', 'Linux', 'Git', 'GitHub Actions']],
];

export const interests = ['Storage engines', 'Distributed systems', 'Information retrieval', 'LLM agents'];

/** `git log --oneline` of github.com/Vishwa173/Atlas, newest first (fetched from GitHub). Shown on the monitor. */
export const atlasLog = [
  '621d461 feat(storage): add multi-level compaction',
  '3039c9a test(storage): add fuzz targets and kill -9 crash test',
  '8bf5ad5 feat(storage): add level-0 compaction',
  'bbc6f77 feat(storage): add iterators and snapshots',
  '7196ace feat(storage): add memtable flush and manifest recovery',
  '92d868d feat(storage): add manifest version edits',
  '188f92c feat(storage): add sstable reader',
  '8207cf7 feat(storage): add sstable writer',
  'bae2cee feat(storage): add bloom filter',
  '014de79 feat(storage): run DB on memtable and write batches',
  '8e58ea8 feat(storage): add skiplist memtable',
  'fc37183 feat(storage): add internal keys and write batches',
  'caf2596 fix(storage): reject WAL records larger than replay accepts',
  'c5c67b6 feat(storage): add WAL-backed in-memory key-value store',
  '14afdad feat(storage): add write-ahead log with torn-write recovery',
  '644ffcd Add README, go.mod; stop tracking docs',
  '548da9a Initial commit',
];

/** internal/storage/wal.go, verbatim from the Atlas repo (Append and append). Shown in the editor on the monitor. */
export const walFile = { path: 'internal/storage/wal.go', firstLine: 66 };
export const walSnippet = `// Append writes payload as a single record. If sync is true, Append returns
// only after the record has been flushed to stable storage.
//
// Errors are permanent: after a failed write or fsync the state of the file
// is unknown, and a retried fsync may report success without persisting data,
// so every later call returns the same error. The exception is
// ErrRecordTooLarge, which is reported before anything is written.
func (l *WAL) Append(payload []byte, sync bool) error {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.err != nil {
		return l.err
	}
	if len(payload) > maxRecordSize {
		return ErrRecordTooLarge
	}
	if err := l.append(payload, sync); err != nil {
		l.err = err
		return err
	}
	return nil
}

func (l *WAL) append(payload []byte, sync bool) error {
	if _, err := l.w.Write(encodeRecord(recFull, payload)); err != nil {
		return err
	}
	if err := l.w.Flush(); err != nil {
		return err
	}
	if sync {
		return l.f.Sync()
	}
	return nil
}`;
