// Personal details, links, about-me content and experience. Edit freely; empty links are hidden.
export const profile = {
  name: "Avie Vasantlal",
  initials: "AV",
  role: "Computer Engineer",
  tagline: "I build firmware, the services that read it, and PCBs.",
  bio: [
    "B.S. Computer Engineering, minor in Computer Science, Penn State (2026). My projects tend to connect: a gas-turbine governor model runs inside Cortex-M4 firmware, which streams authenticated frames to a ground station deployed on AWS.",
    "Most of the embedded work runs in emulation (QEMU and Renode), and each project page says so plainly.",
  ],
  location: "Suffield, CT · open to relocation",
  links: {
    github: "https://github.com/vsntll",
    email: "avasantlal@gmail.com",
    linkedin: "https://www.linkedin.com/in/avasantlal",
    resume: "assets/resume.pdf", // the Resume buttons appear once this file exists; set "" to turn them off
  },
};

// Lines on the map. Colours live in css/tokens.css (--line-<id>); letter is the bullet.
export const lines = [
  { id: "embedded", letter: "E", name: "Embedded" },
  { id: "software", letter: "S", name: "Software" },
  { id: "hardware", letter: "H", name: "Hardware" },
  { id: "controls", letter: "C", name: "Controls" },
  { id: "ml", letter: "M", name: "Machine learning" },
  { id: "academic", letter: "A", name: "Academic" },
];

// Routes on the network map: station ids in order, or [x, y] bends between them.
export const routes = {
  // Software is the circle line: it ends where it starts.
  software: ["image-compression", [440, 510], [570, 640], "xsnap", "audiorip", "web-ipod", [910, 640], "hwstats", [1040, 510], "ground-station", [1040, 270], [910, 140], "access-log-api", "qt-camera-viewer", "xvalue", [570, 140], [440, 270], "sdrlab", "image-compression"],
  embedded: ["nittany-motorsports", "rtos-kernel", "telemetry-gateway", "qt-camera-viewer"],
  hardware: ["nittany-motorsports", [480, 720], "sorting-cell", "pipelined-processor"],
  controls: ["sorting-cell", [450, 390], "gas-turbine-governor"],
  ml: ["xsnap", "gas-turbine-governor", "xvalue"], // a straight chord across the ring, parallel to Embedded so they never cross
  academic: ["memory-allocator", "scheduled-processor", "pipelined-processor"],
}

// Toolbox on the about section. Keep it to what you can defend in an interview.
export const toolbox = [ // line sets each strip's colour
  { group: "Languages", line: "trunk", items: ["C", "C++", "Python", "Java", "TypeScript", "SQL", "Verilog", "VHDL", "MATLAB"] },
  { group: "Embedded", line: "embedded", items: ["Cortex-M4", "STM32", "ESP32", "CAN", "RTOS internals", "Renode", "QEMU", "GDB"] },
  { group: "Hardware", line: "hardware", items: ["KiCad", "Altium", "SPICE", "4-layer PCB", "Power distribution", "Oscilloscope", "Logic analyzer", "Hand soldering"] },
  { group: "Software", line: "software", items: ["Spring Boot", "PostgreSQL", "REST", "Docker", "k3s", "AWS", "Qt", "GitHub Actions", "CuPy"] },
  { group: "Controls", line: "controls", items: ["Simulink", "System Composer", "PID", "CODESYS"] },
  { group: "Machine learning", line: "ml", items: ["scikit-learn", "PyTorch", "pandas"] },
];

// The personal side. Short and true.
export const offMap = [
  { title: "HackPSU", text: "Two years as Director of Entertainment for Penn State's hackathon, then on the logistics team." },
  { title: "THON", text: "Treasurer for Everyday Benefitting THON, managing the budget for a year." },
  { title: "Bench projects", text: "Refurbished a Technics turntable, built a Baxandall tone circuit, and build and service my own PCs." },
  { title: "Sports numbers", text: "Football and NFL stats, and a fantasy league every season. xValue and xSnap are where that goes." },
  { title: "Music", text: "Enough that two projects on the map (Web iPod and audiorip) exist to play it." },
];

export const experience = [
  {
    role: "Software Engineer, AI Model Augmentation",
    org: "Outlier",
    when: "May – Aug 2025",
    start: "2025-05",
    end: "2025-08",
    where: "San Francisco, CA",
    line: "software",
    points: [
      "Developed and validated C/C++ and Python solutions for agentic engineering tasks used to train and evaluate LLMs.",
      "Built GitHub Actions CI pipelines and reproducible Linux test harnesses; root-cause work cut flaky tests 30% and triage time 25%.",
    ],
  },
  {
    role: "Embedded Systems Engineer Intern",
    org: "Nittany Motorsports (Penn State FSAE)",
    when: "Aug 2023 – May 2024",
    start: "2023-08",
    end: "2024-05",
    where: "State College, PA",
    line: "embedded",
    points: [
      "Designed a 4-layer STM32 control PCB and two-node CAN firmware; passed FSAE electrical tech inspection.",
    ],
    project: "nittany-motorsports",
  },
];

export const leadership = [
  { role: "Director of Entertainment", org: "HackPSU", when: "Dec 2023 – Dec 2025", start: "2023-12", end: "2025-12" },
  { role: "Treasurer", org: "Everyday Benefitting THON", when: "May 2025 – May 2026", start: "2025-05", end: "2026-05" },
];

export const education = {
  degree: "B.S. Computer Engineering, minor in Computer Science",
  school: "The Pennsylvania State University",
  when: "Aug 2022 – May 2026",
  start: "2022-08",
  end: "2026-05",
};
