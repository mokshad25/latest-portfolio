import type { Portfolio } from "./types";

const GH = "https://github.com/mokshad25";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE ONLY FILE YOU EDIT FOR CONTENT.
 *  Source: "Master prompt.md" → Site content (imported from the current site).
 *  "[TBD]" = missing, "[confirm]" = needs checking. Both render as dashed badges in development.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const portfolio: Portfolio = {
  meta: {
    name: "Mokshad Kanaujia",
    monogram: "MK",
    label: "AI Team Lead at icebrkr, open to internships",
    headline: [
      { text: "Building AI", strong: true },
      { text: " that " },
      { text: "ships", strong: true, italic: true },
      { text: " to real users" },
    ],
    headlinePlain: "Building AI that ships to real users",
    subline:
      "CS student specialising in cybersecurity. I take AI ideas from problem statement to working product: the model, the backend and the interface.",
    humanLine: "AI engineer, where models meet real products",
    ctaRound: "Let's talk",
    currentRole: "AI Team Lead @ icebrkr",
    location: "Chennai, open to relocate",
    email: "mokshadkanaujia@gmail.com",
    resumeUrl: "/resume-placeholder.pdf",
    availability: "Open to AI and backend internships. Based in Chennai, happy to relocate.",
    siteUrl: "https://example.com",
    description:
      "Mokshad Kanaujia, AI/ML engineer who ships: on-device models, agents and the backends behind them. AI Team Lead at icebrkr.",
    lastUpdated: "2026-12-24",
    closingLine: "Building something that can’t afford to fail? Let’s talk.",
    portrait: undefined,
  },

  socials: [
    { label: "GitHub", url: "https://github.com/mokshad25", icon: "github" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/mokshad-kanaujia/", icon: "linkedin" },
    { label: "Email", url: "mailto:mokshadkanaujia@gmail.com", icon: "email" },
  ],

  experience: [
    {
      role: "AI Team Lead, IB Fridge",
      company: "icebrkr",
      type: "Part-time",
      start: "Jul 2026",
      end: "Present",
      location: "Remote",
      bullets: [
        "Own the on-device AI model stack for IB Fridge, a grocery AI app.",
        "Lead a team of interns from model research to shipped features.",
      ],
      tech: ["Python", "On-device ML", "SLMs"],
    },
    {
      role: "UI/UX Designer Intern",
      company: "EvoDoc",
      type: "Internship",
      start: "May 2026",
      end: "Jul 2026",
      bullets: [
        "Designed and built 6 to 7 websites, frontend plus backend prototypes, for cafés, schools and EvoDoc itself.",
      ],
      tech: ["Figma", "React", "Next.js", "Node.js"],
    },
    {
      role: "B2B Sales & Dealer Onboarding",
      company: "Hub4Estate",
      type: "Part-time",
      bullets: ["Onboard dealers to an early-stage electrical-materials marketplace."],
      tech: ["Sales", "Ops"],
    },
  ],

  projects: [
    {
      slug: "tremor",
      title: "TREMOR",
      claim: "It notices the incident three seconds in, and keeps the evidence.",
      tagline: "A crash-safe log pipeline that learns what normal looks like and pages you when it stops.",
      featured: true,
      order: 1,
      category: ["Backend", "AI/ML", "Security"],
      role: "Began as a four-person team project for Acentra Health’s Build to Care. I rebuilt it alone in Go.",
      problem: "Logs hold the first sign of an incident, but fixed thresholds either miss it or page people all night. And a pipeline that drops events in a crash loses them exactly when they matter.",
      solution: "A Go service that takes logs over HTTP and OpenTelemetry, strips personal data before anything touches disk, writes every event to a log before acknowledging it, and learns a baseline per service to spot bursts, drifts and silences.",
      facts: [
        { value: "230,000", label: "events per second sustained on 4 cores, with redaction on" },
        { value: "0", label: "acknowledged events lost across 150 forced crashes" },
        { value: "< 85 ms", label: "from log line to alert, for every alert measured" },
      ],
      source: { label: "Benchmarks and method", url: `${GH}/Tremor/blob/main/go/bench/results.md` },
      stack: ["Go", "Python", "FastAPI", "React", "OpenTelemetry", "Prometheus", "Grafana", "Docker"],
      links: { github: `${GH}/Tremor` },
      caseStudy: [
        {
          heading: "Catching it early",
          body: "This is one of TREMOR’s labelled test scenarios. A payment service runs at about 2% errors, then a fault pushes it to 79% for thirty seconds. TREMOR alerts three seconds in. A fixed 5% threshold raises false alarms on the same recording before and after the fault.",
          figure: "incident",
        },
        {
          heading: "Losing nothing",
          body: "An event is acknowledged only after it is safely on disk. To test that, a script killed the process with kill -9 one hundred and fifty times, in three runs of fifty, and compared what was acknowledged with what survived. Nothing was missing. It does not simulate a power cut, where the operating system’s own cache would go too.",
        },
        {
          heading: "Keeping up",
          body: "Profiling showed one text-masking step was the bottleneck. Rewriting it as a single pass took that step and the pattern matching after it from 10.9 to 1.1 microseconds per message. On the same machine TREMOR then accepted about 3.8 times more than Vector and Fluent Bit while doing more work per event.",
        },
        {
          heading: "Letting the model explain, never decide",
          body: "A language model writes the incident summary, but only after the alert has gone out from plain, tested code. If its answer is malformed or cites nothing, a template replaces it. I scored 44 summaries by hand, and all 44 named the right service and the right trigger.",
        },
      ],
    },
    {
      slug: "screenforge",
      title: "ScreenForge",
      claim: "An operator asks. A safe control screen appears.",
      tagline: "Live, read-only screens for industrial machines, built from a sentence or from the alarm itself.",
      featured: true,
      order: 2,
      category: ["AI/ML", "Full-stack"],
      role: "Version 1 was built with Kostubh Kumar for Schneider Electric’s SMART HMI Innovation Marathon. Version 2 is my own rebuild.",
      problem: "When a machine misbehaves, operators dig through fixed screens for the few readings that matter. Letting a language model draw screens is quick, but it could invent a sensor or offer a control it should not.",
      solution: "The model never writes interface code. It returns a short specification, a validator checks it against the machine’s real signals, and ordinary code lays it out for each panel size. Alarms skip the model entirely.",
      facts: [
        { value: "Finalist", label: "at Schneider Electric’s SMART HMI Innovation Marathon, 2026" },
        { value: "< 1 ms", label: "to build a troubleshooting screen when an alarm raises, with no model involved" },
        { value: "215", label: "API tests, six against a simulated plant over real protocols" },
      ],
      source: { label: "Tests and architecture", url: `${GH}/screen-forge` },
      stack: ["Python", "FastAPI", "Next.js", "React", "Tailwind", "OPC UA", "Modbus TCP", "SQLite"],
      links: { github: `${GH}/screen-forge` },
      shots: [
        { src: "/work/screenforge-alarm.webp", width: 1800, height: 1125, alt: "ScreenForge showing a high condenser pressure alarm at 12.9 bar, with a trend line jumping past its limit", caption: "An alarm screen, built from the alarm’s own playbook without the model" },
        { src: "/work/screenforge-panels.webp", width: 1800, height: 1125, alt: "The same alarm laid out side by side for a 7 inch and a 10 inch panel", caption: "The same alarm on two panel sizes; the smaller one says what it left out" },
        { src: "/work/screenforge-link-down.webp", width: 1800, height: 1125, alt: "A reading hatched and labelled bad quality after its network link dropped", caption: "A dropped link: the last value is held, hatched and marked as bad quality" },
        { src: "/work/screenforge-import.webp", width: 1800, height: 1125, alt: "Dialog for adding a machine by browsing its OPC UA server", caption: "Adding a machine by browsing its server" },
      ],
      caseStudy: [
        { heading: "Keeping the model in a small box", body: "The model picks component types, links them to signals and sets priorities. That is all it can say. A three-layer validator rejects anything that names an unknown signal, touches a command, or puts a gauge on an on/off value. It explains the error instead of quietly repairing it." },
        { heading: "Alarms can’t wait for a model", body: "When an alarm raises, its screen comes from a fixed playbook: the alarm, the signal and its trend, the related readings, and the health of the network link. Same alarm, same screen, every time.", shot: 1 },
        { heading: "Honest about bad data", body: "If a link drops, the last value stays on screen but is hatched and labelled. An alarm on that signal holds its state, so a pulled cable never looks like a compressor trip.", shot: 2 },
        { heading: "No new code for a new machine", body: "Point ScreenForge at an OPC UA server and it reads the units, ranges, writable points and alarms itself. The new machine can be asked about straight away.", shot: 3 },
      ],
    },
    {
      slug: "stockguard",
      title: "StockGuard",
      claim: "The agent proposes. Tested code decides.",
      tagline: "An AI purchasing agent for shop inventory that cannot approve its own spending.",
      featured: true,
      order: 3,
      category: ["AI/ML", "Backend"],
      role: "Built for the Razorpay AI Buildathon.",
      problem: "An agent that can spend money needs limits it can’t talk its way around. If the model that suggests a purchase also approves it, there are none.",
      solution: "The agent suggests what to reorder. A separate policy engine, plain code with no model in it, checks the vendor, two spending caps and the daily order limit. Purchases near a cap wait for a person, and every outcome is logged.",
      facts: [
        { value: "4", label: "checks on every purchase, none made by a model" },
        { value: "90%", label: "of a spending cap is where a person has to approve" },
        { value: "15", label: "tests on the policy engine, approvals and retries" },
      ],
      source: { label: "Policy engine and tests", url: `${GH}/razorpay-stockgaurd` },
      stack: ["TypeScript", "Next.js", "SQLite", "Groq", "Razorpay API", "Vitest"],
      links: { github: `${GH}/razorpay-stockgaurd` },
      caseStudy: [
        { heading: "Splitting the roles", body: "The agent has no route to an order. It hands over a proposal, and only a decision from the policy engine can create one. If someone tricks the model, the worst it can do is make a bad suggestion that gets turned down." },
        { heading: "One retry, with a number", body: "When a cap blocks an order, the engine works out the largest amount that would still fit and gives the agent one chance to use it. The agent can take the smaller order or drop it. Orders blocked for other reasons are never retried." },
        { heading: "A second opinion that can only slow things down", body: "Another model call compares approved orders with recent buying history and flags anything odd for a person. It can raise a flag, but it can never approve an order or override a block." },
        { heading: "What I’d change", body: "Approved orders are created in Razorpay’s test mode through the Orders API, which models collecting a payment, not sending one. The next step is Payouts, so an approved purchase really does move money from shop to vendor." },
      ],
    },
    {
      slug: "netarchitect",
      title: "NetArchitect",
      tagline: "Describe what an office needs and get a network diagram, the reasoning and a full IP plan.",
      featured: false,
      order: 4,
      category: ["Security", "Full-stack"],
      role: "Computer Networks project at SRM",
      problem: "Beginners are asked to pick a network topology before they know why one suits them better than another.",
      solution: "You enter device counts and needs. A rule engine chooses the topology, draws an interactive diagram, explains each decision in plain English and splits the address space into right-sized subnets. It all runs in the browser.",
      stack: ["JavaScript", "React", "Vite", "vis-network", "Vitest"],
      links: { github: `${GH}/NetArchitect` },
      shots: [
        { src: "/work/netarchitect-designer.webp", width: 1440, height: 900, alt: "NetArchitect recommending a hybrid topology for 92 PCs across three departments", caption: "A recommended topology for three departments" },
        { src: "/work/netarchitect-ip-plan.webp", width: 1440, height: 900, alt: "NetArchitect’s IP plan, showing how a /24 network is divided into segments", caption: "The matching IP plan, packed largest subnet first" },
      ],
      caseStudy: [
        { heading: "Rules you can read", body: "Each rule is a small piece of data: a condition, an action and a reason. The reasons become the numbered explanation the user sees, so the answer and its justification can’t drift apart.", shot: 1 },
      ],
    },
    {
      slug: "focuslens",
      title: "FocusLens",
      tagline: "Finds when you focus and what breaks it, from your own browser history.",
      featured: false,
      order: 5,
      category: ["AI/ML"],
      role: "Personal project",
      problem: "Productivity apps upload your browsing data and still can’t tell you why your focus breaks.",
      solution: "FocusLens reads Chrome history on your machine, sorts visits into productive, neutral or distracting, and clusters the hours into recurring patterns. A local dashboard shows your peak hours and the exact points where you drifted.",
      stack: ["Python", "scikit-learn", "Pandas", "SQLite", "Streamlit", "Plotly"],
      links: { github: `${GH}/focuslens` },
      caseStudy: [
        { heading: "Two kinds of clustering", body: "KMeans groups hours into four patterns, such as deep focus or distracted. DBSCAN then picks out the hours that fit none of them, like all-nighters and unusually good days. The labels come from what each cluster contains and aren’t fixed in advance." },
        { heading: "What stays private", body: "Your history is copied to a local database and stays there. The optional AI-written weekly report sends only summary figures, never the sites you visited." },
      ],
    },
    {
      slug: "driver-mirror-ai",
      title: "Driver Mirror AI",
      tagline: "Spots a drowsy or distracted driver from a webcam, in real time.",
      featured: false,
      order: 6,
      category: ["AI/ML"],
      role: "Personal project",
      problem: "Tiredness and distraction cause crashes, and most warning systems are expensive hardware built into the car.",
      solution: "A camera pipeline tracks how open the eyes and mouth are and where the head is pointing, to pick up drowsiness, yawning and looking away. A dashboard logs each event.",
      facts: [{ value: "30 fps", label: "with under 33 ms per frame" }],
      stack: ["Python", "OpenCV", "MediaPipe", "Flask", "SQLite", "Matplotlib"],
      links: { github: `${GH}/DriverMonitorAI` },
      caseStudy: [
        { heading: "Three signals", body: "The ratio of eye height to width shows blinks and closed eyes. The same ratio for the mouth shows yawns. Head direction, solved from facial landmarks, shows when the driver looks away." },
      ],
    },
    {
      slug: "ai-detector",
      title: "AI Detector",
      tagline: "Estimates how likely a text is AI-written, and gives a probability instead of a verdict.",
      featured: false,
      order: 7,
      category: ["AI/ML"],
      role: "Personal project",
      problem: "Yes-or-no AI detectors sound certain when they aren’t, and one wrong label can hurt a real person.",
      solution: "Three signals are blended: a BERT-based classifier, how predictable the text is, and writing style, such as how much sentence length varies. The result is a score with the reasons behind it.",
      stack: ["Python", "PyTorch", "Transformers", "FastAPI", "JavaScript"],
      links: { github: `${GH}/AIdetector`, live: "https://ai-idetector.vercel.app" },
      caseStudy: [
        { heading: "Why a probability", body: "A label hides doubt. A score lets the reader weigh it as one piece of evidence. My own test set is still small, so I treat the output as a hint, and you should too." },
      ],
    },
    {
      slug: "securecorp-dashboard",
      title: "SecureCorp Dashboard",
      tagline: "Document storage where what you can open depends on your clearance level.",
      featured: false,
      order: 8,
      category: ["Security", "Full-stack"],
      role: "Personal project",
      problem: "Sensitive documents need access rules that match real clearance levels.",
      solution: "Four levels, from Public to Top Secret, with role-based access, login tracking, access logs and security alerts.",
      stack: ["React", "Node.js", "Express", "MySQL"],
      links: { github: `${GH}/Securecorp-dashboard` },
    },
    {
      slug: "job-platform",
      title: "Campus Job Platform",
      tagline: "A LinkedIn-style network for students, recruiters and admins.",
      featured: false,
      order: 9,
      category: ["Full-stack"],
      role: "Personal project",
      problem: "Campus hiring is scattered across spreadsheets and group chats.",
      solution: "Profiles, posts, job listings, applications and search in one place, with separate dashboards and permissions for students, recruiters and admins.",
      stack: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
      links: { github: `${GH}/linkedin-clone`, live: "https://linkedin-clone-coral-alpha.vercel.app" },
    },
    {
      slug: "ai-study-planner",
      title: "AI Study Planner",
      tagline: "Turns goals, subjects and deadlines into a study schedule.",
      featured: false,
      order: 10,
      category: ["AI/ML", "Backend"],
      role: "Personal project",
      problem: "Students plan around deadlines, not around how they learn.",
      solution: "A modular API checks the input and generates the schedule, with a React front end on top.",
      stack: ["Python", "FastAPI", "React", "Tailwind"],
      links: { github: `${GH}/AIstudyplanner` },
    },
    {
      slug: "club-blog",
      title: "Club Blog",
      tagline: "A blog for a college club, with admin and member roles.",
      featured: false,
      order: 11,
      category: ["Full-stack"],
      role: "Personal project",
      problem: "Club updates kept getting lost in group chats.",
      solution: "One place to publish and manage posts, with separate permissions for admins and members.",
      stack: ["Next.js", "CSS Modules", "MongoDB"],
      links: { github: `${GH}/club-blog-app`, live: "https://club-blog-app.vercel.app" },
    },
  ],

  skills: [
    {
      category: "AI / ML",
      items: [
        { name: "PyTorch", level: "daily", projects: ["ai-detector"] },
        { name: "TensorFlow", level: "familiar" },
        { name: "Transformers (BERT)", short: "Transformers", level: "daily", projects: ["ai-detector"] },
        { name: "scikit-learn", level: "daily", projects: ["focuslens"] },
        { name: "OpenCV", level: "daily", projects: ["driver-mirror-ai"] },
        { name: "MediaPipe", level: "daily", projects: ["driver-mirror-ai"] },
        { name: "LLMs & SLMs", level: "daily", projects: ["stockguard", "screenforge", "tremor", "ai-study-planner"] },
      ],
    },
    {
      category: "Languages",
      items: [
        { name: "Python", level: "daily", projects: ["tremor", "screenforge", "ai-detector", "driver-mirror-ai", "focuslens", "ai-study-planner"] },
        { name: "C", level: "familiar" },
        { name: "TypeScript", level: "daily", projects: ["stockguard", "screenforge", "tremor", "job-platform"] },
        { name: "JavaScript", level: "daily", projects: ["netarchitect", "securecorp-dashboard", "club-blog", "ai-detector"] },
        { name: "SQL", level: "daily", projects: ["securecorp-dashboard", "focuslens", "stockguard"] },
        { name: "Go", level: "familiar", projects: ["tremor"] },
      ],
    },
    {
      category: "Backend",
      items: [
        { name: "FastAPI", level: "daily", projects: ["tremor", "screenforge", "ai-detector", "ai-study-planner"] },
        { name: "Flask", level: "daily", projects: ["driver-mirror-ai"] },
        { name: "Node.js", level: "daily", projects: ["securecorp-dashboard", "stockguard"] },
        { name: "Express", level: "familiar", projects: ["securecorp-dashboard"] },
        { name: "REST APIs", level: "daily", projects: ["ai-study-planner", "ai-detector", "tremor", "screenforge"] },
      ],
    },
    {
      category: "Frontend",
      items: [
        { name: "React", level: "daily", projects: ["tremor", "screenforge", "stockguard", "netarchitect", "securecorp-dashboard", "ai-study-planner"] },
        { name: "Next.js", level: "daily", projects: ["screenforge", "stockguard", "job-platform", "club-blog"] },
        { name: "Tailwind CSS", short: "Tailwind", level: "daily", projects: ["screenforge", "stockguard", "job-platform", "ai-study-planner"] },
        { name: "Streamlit", level: "familiar", projects: ["focuslens"] },
      ],
    },
    {
      category: "Data",
      items: [
        { name: "MySQL", level: "familiar", projects: ["securecorp-dashboard"] },
        { name: "MongoDB", level: "familiar", projects: ["club-blog"] },
        { name: "SQLite", level: "daily", projects: ["tremor", "screenforge", "stockguard", "driver-mirror-ai", "focuslens"] },
        { name: "Supabase", level: "familiar", projects: ["job-platform"] },
        { name: "Pandas", level: "daily", projects: ["focuslens"] },
        { name: "NumPy", level: "daily", projects: ["ai-detector", "driver-mirror-ai", "tremor"] },
      ],
    },
    {
      category: "Security",
      items: [
        { name: "Kali Linux", level: "familiar" },
        { name: "Role-based access", short: "RBAC", level: "daily", projects: ["securecorp-dashboard", "job-platform", "club-blog"] },
        { name: "Auth & hashing", short: "Auth", level: "daily", projects: ["securecorp-dashboard"] },
        { name: "Network security", short: "NetSec", level: "familiar", projects: ["netarchitect"] },
        { name: "Ethical hacking", short: "Hacking", level: "familiar" },
      ],
    },
    {
      category: "Tools",
      items: [
        { name: "Git", level: "daily", projects: ["job-platform", "club-blog"] },
        { name: "GitHub", level: "daily" },
        { name: "Linux", level: "daily", projects: ["tremor"] },
        { name: "Vercel", level: "daily", projects: ["job-platform", "club-blog", "ai-detector"] },
        { name: "Google Colab", short: "Colab", level: "familiar", projects: ["ai-detector"] },
      ],
    },
  ],

  about: {
    photo: undefined,
    paragraphs: [
      "I'm Mokshad Kanaujia, a Computer Science student at SRM Institute of Science and Technology specialising in Cybersecurity, and AI Team Lead at icebrkr.",
      "I like taking ideas from a problem statement to a working product: the model, the backend behind it and an interface people enjoy using. My security background means I think about where a system will fail before it ships.",
      "I'm looking for startup teams where speed, ownership and real-world impact matter more than perfect plans.",
    ],
    facts: [
      { label: "University", value: "SRM Institute of Science and Technology" },
      { label: "Degree", value: "B.Tech CSE (Cybersecurity)" },
      { label: "Graduation", value: "January 2028" },
      { label: "Based in", value: "Chennai, open to relocate" },
      { label: "Focus", value: "AI/ML engineering, backend" },
      { label: "Status", value: "Open to internships" },
    ],
    currently: [
      { label: "Building", value: "On-device AI for IB Fridge" },
    ],
  },

  achievements: [
    {
      title: "Finalist, SMART HMI Innovation Marathon",
      event: "SMART HMI Innovation Marathon",
      organiser: "Schneider Electric",
      result: "Finalist",
      date: "Sep 2026",
    },
    {
      title: "StockGuard at Razorpay AI Buildathon",
      event: "Razorpay AI Buildathon",
      organiser: "Razorpay",
    },
    {
      title: "TREMOR at Acentra Health Build to Care",
      event: "Build to Care",
      organiser: "Acentra Health",
    },
  ],

  certificates: [
    { title: "Cybersecurity Analyst Job Simulation", issuer: "Tata Group", date: "2025", featured: true },
    { title: "Ethical Hacking and Cyber Security Workshop", issuer: "Anywhere Door", date: "2025", featured: true },
  ],

  sections: {
    experience: true,
    projects: true,
    skills: true,
    about: true,
    certificates: true,
    connect: true,
  },

  terminal: {
    enabled: true,
    flag: "flag{s1gnal_fr0m_n01se}",
    hint: "Some files are hidden. Some strings are encoded.",
  },
};
