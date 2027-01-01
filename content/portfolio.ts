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
    resumeUrl: "/mokshad-kanaujia-resume.pdf",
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
      claim: "Fixed alert limits miss incidents or cry wolf. Tremor learns what normal looks like.",
      tagline: "Real-time log anomaly detection, with a live dashboard that explains every alert.",
      featured: true,
      order: 1,
      category: ["Backend", "AI/ML", "Security"],
      role: "Built by a team of four. I wrote the log ingestion, the simulator and the evaluation, then rebuilt the pipeline on my own in Go.",
      problem: "Logs hold the first sign of an incident, but a fixed alert limit doesn’t know what is normal for each service. Set it high and it misses real trouble. Set it low and it raises false alarms until people stop looking.",
      solutionTitle: "What it does",
      solution: "Tremor reads logs as they are written and learns a baseline for each service. It alerts on error spikes, silence, new log patterns and slowdowns, and each alert says what changed.",
      facts: [
        { value: "10 of 10", label: "test scenarios right at WARNING or above; a fixed 5% limit got 2" },
        { value: "0", label: "false alarms at WARNING or above, across 248,557 simulated log lines" },
        { value: "2.6×", label: "more events per second in the Go version after rewriting its slowest step" },
      ],
      source: { label: "Full evaluation results", url: `${GH}/Tremor/blob/main/docs/EVAL.md` },
      stack: ["Python", "FastAPI", "Go", "React", "TypeScript", "Docker"],
      links: { github: `${GH}/Tremor` },
      video: {
        src: "/work/tremor-demo.mp4",
        loop: "/work/tremor-loop.mp4",
        poster: "/work/tremor-poster.jpg",
        description: "Silent, captioned recording of the Tremor dashboard. A simulated database outage opens an alert, the error rate climbs, the incident is acknowledged and then resolves. A second test catches a payment slowdown. It ends with the accuracy results.",
      },
      caseStudy: [
        {
          heading: "How it works",
          body: "Every log line takes the same path. Emails, card numbers and tokens are masked before any analysis, and lines that say the same thing are grouped into one pattern.",
          figure: "pipeline",
        },
        {
          heading: "My role",
          body: "I built the ingestion side: following log files as they grow, parsing, masking and pattern grouping. I also built the simulator and the evaluation. My teammates built the detectors, alerts, API and AWS integration.",
        },
        {
          heading: "Results",
          body: "I replayed the same 10 labelled scenarios through Tremor and through a fixed 5% error limit. The fixed limit only watches the error rate, so it can’t see silence, new patterns or slowdowns, and it still raised false alarms.",
          figure: "comparison",
        },
        {
          heading: "One incident, second by second",
          body: "In this scenario a payment service runs at about 2% errors, then a fault pushes it to 79% for thirty seconds. Tremor’s first notice comes three seconds in, and it reaches WARNING a second later.",
          figure: "incident",
        },
        {
          heading: "The hard part: a fair test",
          body: "It is easy to write a test your own tool passes. So every fault starts only after a clean warm-up, and a written rule decides what counts as a detection, a duplicate or a false alarm. Four scenarios contain no incident at all. The results are also published with low-level INFO notices counted, where Tremor looks worse.",
        },
        {
          heading: "Rebuilding it in Go",
          body: "Profiling my Go version showed that masking was the bottleneck. Replacing five regex passes with a single scan raised throughput from 124,000 to 321,000 events per second. A write-ahead log saves each event before it is acknowledged. Across 150 forced crashes, in three runs of 50, no acknowledged event was lost. That test doesn’t cover a power cut.",
        },
        {
          heading: "Limitations",
          body: "The accuracy results come from simulated logs, not production traffic. Tremor isn’t deployed, and the dashboard has no login yet. With INFO notices counted, it still averages 4.65 false alarms an hour.",
        },
      ],
    },
    {
      slug: "fakeshield",
      title: "FakeShield",
      claim: "AI made fake reviews cheap. FakeShield flags them while you shop.",
      tagline: "A Chrome extension that flags AI-generated product reviews on Amazon and Flipkart.",
      featured: true,
      order: 3,
      category: ["AI/ML", "Full-stack"],
      role: "Personal project. I built the model, the API and the extension.",
      problem: "AI makes convincing fake reviews cheap to produce, and shoppers have no easy way to spot them.",
      solutionTitle: "What it does",
      solution: "FakeShield puts a badge next to each review as you shop: Real, Uncertain or AI, with a confidence score. It picks up reviews that load late and counts how many it has scanned on each tab. You can also paste any review into the popup to check it. It works on six Amazon domains and Flipkart.",
      facts: [
        { value: "98.5%", label: "accuracy on 2,400 reviews the model had never seen" },
        { value: "95.3%", label: "of fakes caught from GLM, an AI model kept out of training" },
        { value: "10 of 1,200", label: "genuine reviews wrongly flagged as AI" },
      ],
      source: { label: "Full evaluation notebook", url: `${GH}/fakeshield/blob/main/notebooks/02_model_evaluation.ipynb` },
      stack: ["Python", "PyTorch", "Hugging Face Transformers", "scikit-learn", "FastAPI", "JavaScript", "Chrome Manifest V3", "Docker"],
      links: { github: `${GH}/fakeshield` },
      shots: [
        { src: "/work/fakeshield-badges.webp", width: 1800, height: 1001, alt: "FakeShield on an Amazon product page. A review carries a red badge reading AI 100%, and the extension’s popup shows 13 reviews scanned, 1 flagged as AI and a pasted review also marked AI", caption: "FakeShield on a live Amazon page: a badge on the review, and the popup checking pasted text. Reviewers’ names are blurred" },
      ],
      video: {
        src: "/work/fakeshield-demo.mp4",
        loop: "/work/fakeshield-loop.mp4",
        poster: "/work/fakeshield-poster.jpg",
        description: "Silent recording of FakeShield in Chrome. On a Flipkart headphones page, badges beside the reviews change from Checking to Real or AI, and the popup counts what was scanned. On an Amazon phone case page, a review marked AI is pasted into the popup, which gives the same result. Reviewers’ names and photos are blurred.",
      },
      caseStudy: [
        { heading: "How it works", body: "A script on the page finds the reviews and hands them to the extension’s background worker. The worker sends each one to a FastAPI server, where a fine-tuned DistilBERT model scores it. The score comes back as a coloured badge beside the review." },
        { heading: "Testing on an AI it had never seen", body: "A detector can look good by learning the habits of the AI models it trained on. So I trained on fakes from DeepSeek, LFM2.5 and written templates, and kept fakes from GLM only for the test. It caught 95.3% of those, against 98.0% for DeepSeek and 98.3% for LFM2.5." },
        { heading: "My first dataset was too easy", body: "My first fakes were written from templates, and a Random Forest baseline scored 92.7% on that dataset. On the wider test set, with fakes from real language models, the same baseline fell to 73.8%. That showed the data was the problem, so I trained DistilBERT on model-written fakes as well." },
        { heading: "Removing a shortcut", body: "AI text often has em dashes and curly quotes, and a model can learn to look for those instead of the writing. I convert that punctuation to plain characters in training and in use, so it can’t rely on them." },
        { heading: "Pages that keep changing", body: "Flipkart’s class names are generated automatically, so they can’t be trusted to find a review. When they fail, the extension looks for text a shopper would see, such as “Verified Purchase”, and works out the review from there." },
        { heading: "Fitting in 512 MB", body: "The free server has 512 MB of memory. I used the CPU-only build of PyTorch, trimmed the dependencies and made a second language model optional, so the API fits." },
        { heading: "Limitations", body: "The model was trained on English Amazon reviews, so its accuracy on Flipkart and in other languages hasn’t been measured. Fakes edited by a person, or written by other AI models, may be harder to catch. A score is a signal, not proof." },
      ],
    },
    {
      slug: "stockguard",
      title: "StockGuard",
      claim: "It restocks the shop, but it can’t approve its own spending.",
      tagline: "An AI agent that reorders inventory, with a policy engine that controls what it can spend.",
      featured: true,
      order: 4,
      category: ["AI/ML", "Backend", "Full-stack"],
      role: "Built for the Razorpay AI Buildathon.",
      problem: "Shops lose sales when stock runs out. Reordering by hand is easy to forget, and handing it to an AI means one bad signal can become a large purchase nobody wanted.",
      solutionTitle: "What it does",
      solution: "An AI agent reads stock levels and proposes what to reorder, with a reason for each item. Separate rule-based code then allows or blocks every proposal. Allowed purchases become Razorpay test orders, purchases close to a spending cap wait for a person, and each decision is logged with its reason.",
      facts: [
        { value: "4", label: "vendor and spending checks on every proposal, none made by a model" },
        { value: "90%", label: "of a monthly cap is where a person has to approve" },
        { value: "32", label: "tests covering the policy rules, approvals, retries and bad model output" },
      ],
      source: { label: "Policy engine and tests", url: `${GH}/razorpay-stockgaurd/tree/main/src/lib/policy` },
      stack: ["TypeScript", "Next.js", "React", "Tailwind", "Groq", "Razorpay API", "SQLite", "Vitest"],
      links: { github: `${GH}/razorpay-stockgaurd` },
      shots: [
        { src: "/work/stockguard-ledger.webp", width: 1800, height: 1002, alt: "StockGuard’s audit ledger. One USB-C cable order is allowed, and seven others are blocked for passing the daily order limit, passing a vendor’s monthly cap or using a vendor that isn’t approved", caption: "The audit ledger after several runs on sample stock. The Razorpay test order ID is blurred" },
      ],
      caseStudy: [
        { heading: "How it works", body: "Each proposal goes through four checks in order: is the vendor approved, does it fit that vendor’s monthly cap, does it fit the overall monthly cap, and is there room under the daily order limit. The first failure blocks it. The rules are plain TypeScript, so the same inputs always give the same answer." },
        { heading: "The agent isn’t told the budget", body: "When it proposes an order, the agent only sees stock data, and its instructions say that a separate system will check every purchase. It proposes what the shop needs, and the limits stay in code it can’t change. Prices come from the inventory, not the model, and unknown items or invalid quantities are skipped." },
        { heading: "Every decision has a reason", body: "The dashboard lists every outcome with the rule behind it, and the order ID when there is one. The ledger is stored in SQLite, along with the agent’s own reasoning.", shot: 0 },
        { heading: "When a person steps in", body: "A purchase that reaches 90% of a monthly cap waits for someone to approve or reject it. While it waits, its cost counts towards the caps, so a later run can’t spend the same money. The policy is checked again on approval, so even a person can’t push an order over a limit." },
        { heading: "A second AI that can’t say yes", body: "Another model call compares allowed purchases with past orders and flags unusual ones for a person. It can’t approve an order or override a block. If it is unavailable, the run carries on, because the policy checks have already passed." },
        { heading: "One retry, with a number", body: "When a cap blocks a purchase, the engine works out the largest quantity that would still fit. The agent gets one chance to order less or drop the item, and the smaller order goes through every check again." },
        { heading: "Limitations", body: "StockGuard is a prototype on sample inventory, and Razorpay’s test mode means no real money moves. It has no login, and two runs started at the same moment could both place orders. Razorpay Orders collect payments, so paying vendors for real would need RazorpayX Payouts." },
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
      slug: "netarchitect",
      title: "NetArchitect",
      tagline: "Describe what an office needs and get a network diagram, the reasoning and a full IP plan.",
      featured: false,
      order: 5,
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
      order: 6,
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
      order: 7,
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
  ],

  skills: [
    {
      category: "AI / ML",
      items: [
        { name: "PyTorch", level: "daily", projects: ["fakeshield"] },
        { name: "TensorFlow", level: "familiar" },
        { name: "Transformers (BERT)", short: "Transformers", level: "daily", projects: ["fakeshield"] },
        { name: "scikit-learn", level: "daily", projects: ["fakeshield", "focuslens"] },
        { name: "OpenCV", level: "daily", projects: ["driver-mirror-ai"] },
        { name: "MediaPipe", level: "daily", projects: ["driver-mirror-ai"] },
        { name: "LLMs & SLMs", level: "daily", projects: ["stockguard", "screenforge", "tremor", "ai-study-planner"] },
      ],
    },
    {
      category: "Languages",
      items: [
        { name: "Python", level: "daily", projects: ["tremor", "screenforge", "fakeshield", "driver-mirror-ai", "focuslens", "ai-study-planner"] },
        { name: "C", level: "familiar" },
        { name: "TypeScript", level: "daily", projects: ["stockguard", "screenforge", "tremor", "job-platform"] },
        { name: "JavaScript", level: "daily", projects: ["netarchitect", "securecorp-dashboard", "club-blog", "fakeshield"] },
        { name: "SQL", level: "daily", projects: ["securecorp-dashboard", "focuslens", "stockguard"] },
        { name: "Go", level: "familiar", projects: ["tremor"] },
      ],
    },
    {
      category: "Backend",
      items: [
        { name: "FastAPI", level: "daily", projects: ["tremor", "screenforge", "fakeshield", "ai-study-planner"] },
        { name: "Flask", level: "daily", projects: ["driver-mirror-ai"] },
        { name: "Node.js", level: "daily", projects: ["securecorp-dashboard", "stockguard"] },
        { name: "Express", level: "familiar", projects: ["securecorp-dashboard"] },
        { name: "REST APIs", level: "daily", projects: ["ai-study-planner", "fakeshield", "tremor", "screenforge"] },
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
        { name: "Pandas", level: "daily", projects: ["fakeshield", "focuslens"] },
        { name: "NumPy", level: "daily", projects: ["fakeshield", "driver-mirror-ai", "tremor"] },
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
        { name: "Vercel", level: "daily", projects: ["job-platform", "club-blog"] },
        { name: "Google Colab", short: "Colab", level: "familiar" },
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
