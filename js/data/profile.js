// Personal details, links, about-me content and experience. Edit freely; empty links are hidden.
export const profile = {
  name: "Avie Vasantlal",
  initials: "AV",
  role: "Computer Engineer",
  tagline: "I build firmware, the services that read it, and PCBs.",
  bio: [
    "B.S. Computer Engineering, minor in Computer Science, Penn State (2026). My projects tend to connect: a gas-turbine governor model runs inside Cortex-M4 firmware, which streams authenticated frames to a ground station deployed on AWS.",
    "On real hardware: a 4-layer STM32 board for a Formula SAE car that passed electrical tech, and the electronics for a PLC training cell. The RTOS, gateway and governor run in emulation.",
  ],
  location: "Suffield, CT · open to relocation · U.S. Citizen",
  seeking: "Looking for embedded, hardware and software roles",
  links: {
    github: "https://github.com/vsntll",
    email: "avasantlal@gmail.com",
    linkedin: "https://www.linkedin.com/in/avasantlal",
    resume: "assets/resume.pdf", // the Resume buttons appear once this file exists and npm run pages has run; set "" to turn them off
  },
};

// Lines on the map. Colors live in css/tokens.css (--line-<id>); letter is the bullet.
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

// The "Start here" row right after the first screen: the four strongest, in order.
export const startHere = ["sorting-cell", "telemetry-gateway", "rtos-kernel", "ground-station"];

// Toolbox on the about section. Keep it to what you can defend in an interview.
export const toolbox = [ // line sets each strip's color
  { group: "Languages", line: "trunk", items: ["C", "C++", "Python", "Java", "TypeScript", "SQL", "Verilog", "MATLAB"] },
  { group: "Embedded", line: "embedded", items: ["Cortex-M4", "STM32", "ESP32", "CAN", "RTOS internals", "Renode", "QEMU", "GDB"] },
  { group: "Hardware", line: "hardware", items: ["KiCad", "Altium", "SPICE", "4-layer PCB", "Power distribution", "Oscilloscope", "Logic analyzer", "Hand soldering"] },
  { group: "Software", line: "software", items: ["Spring Boot", "PostgreSQL", "REST", "Docker", "k3s", "AWS", "Qt", "GitHub Actions", "CuPy"] },
  { group: "Controls", line: "controls", items: ["Simulink", "System Composer", "PID", "CODESYS"] },
  { group: "Machine learning", line: "ml", items: ["scikit-learn", "PyTorch", "pandas"] },
];

// Toolbox names that a project's stack doesn't list word for word: the projects that show them anyway.
export const shownIn = {
  C: ["gas-turbine-governor"],
  "C++": ["hwstats"],
  Java: ["ground-station"],
  SQL: ["ground-station", "access-log-api", "xvalue", "gas-turbine-governor"],
  "Cortex-M4": ["gas-turbine-governor"],
  STM32: ["gas-turbine-governor"],
  QEMU: ["gas-turbine-governor"],
  "RTOS internals": ["rtos-kernel"],
  "4-layer PCB": ["nittany-motorsports"],
  "Power distribution": ["nittany-motorsports", "sorting-cell"],
  "Hand soldering": ["sorting-cell"],
  REST: ["access-log-api"],
  Qt: ["qt-camera-viewer"],
  PID: ["gas-turbine-governor"],
};

// Role pages to link in applications: /embedded/, /hardware/ and /software/, each with its own resume at assets/resume-<id>.pdf.
// Keep them in step with that resume.
//   does      what Avie does in this kind of role
//   jobs      { org: points }: jobs from experience below, with the points that matter here
//   story     optional project id whose debugging write-up to show
//   numbers   [project id, which of its results]
//   skills    { group: names }
//   more      other projects worth a look
export const roles = [
  {
    id: "embedded", line: "embedded", title: "Embedded and firmware",
    intro: "I write C for Cortex-M4 and STM32: bare-metal firmware, an RTOS kernel from scratch, and CAN nodes for a Formula SAE car. The car board is real hardware; the gateway and RTOS run in emulation.",
    projects: ["telemetry-gateway", "rtos-kernel", "nittany-motorsports"],
    does: [
      "Bare-metal C on the Cortex-M4: startup code, vector table, UART and SPI drivers, and a PendSV context switch in assembly.",
      "Concurrency: a preemptive kernel with priority inheritance, semaphores and queues, and FreeRTOS tasks on an ESP32.",
      "Protocols on the wire: CAN, UART, SPI and Modbus TCP, plus binary frames with CRC-16 and HMAC-SHA256.",
      "Tests that run on every push: nine Robot Framework cases drive the gateway firmware in Renode.",
      "Debugging with GDB, sanitizers, a logic analyzer and an oscilloscope.",
    ],
    jobs: {
      "Nittany Motorsports (Penn State FSAE)": [
        "Wrote C firmware for a two-node CAN network: one node read steering angle, wheel speed and brake pressure; the other computed vehicle dynamics and drove the dash and brake lights.",
        "Checked the frames with a logic analyzer, and noise and grounding with a scope.",
        "Designed the 4-layer STM32 board the firmware runs on.",
      ],
      "Outlier": [
        "Built GitHub Actions CI pipelines and Linux test harnesses for C, C++ and Python; root-cause work cut flaky tests 30% and triage time 25%.",
      ],
    },
    story: "nittany-motorsports",
    numbers: [["telemetry-gateway", 0], ["rtos-kernel", 0], ["nittany-motorsports", 1]],
    skills: {
      "Languages": ["C", "C++", "ARM assembly", "Python", "Bash", "MATLAB"],
      "Targets and tools": ["Cortex-M4", "STM32", "ESP32", "FreeRTOS", "Renode", "QEMU", "GDB", "Linux"],
      "Protocols": ["CAN", "UART", "SPI", "Modbus TCP", "TCP/IP", "CCSDS", "ROS 2 / Micro XRCE-DDS"],
      "Test": ["Robot Framework", "ASan / UBSan", "GitHub Actions", "Logic analyzer", "Oscilloscope"],
    },
    notes: "The car board and CAN nodes ran on real hardware. The gateway runs in Renode and the RTOS in QEMU; its priority scheduling is in the host build, and the Cortex-M4 port schedules round-robin.",
    more: ["sorting-cell", "gas-turbine-governor", "qt-camera-viewer"],
  },
  {
    id: "hardware", line: "hardware", title: "Hardware and electrical",
    intro: "I design boards in KiCad and Altium, size the power behind them, solder them and bring them up on the bench. Two went into real machines: a Formula SAE car and a PLC training cell. The processor is a Verilog design, simulated and synthesized.",
    projects: ["nittany-motorsports", "sorting-cell", "pipelined-processor"],
    does: [
      "Schematic and PCB layout in KiCad and Altium: mixed-signal boards, isolated I/O and multi-rail DC-DC power.",
      "Power design: budgets, SPICE models, and wire, fuse and connector sizing with derating and voltage drop.",
      "Assembly: hand-soldered 0603 parts and ICs, SMD rework and crimped cabling.",
      "Bring-up in stages: short checks with the power off, a current-limited supply, rails verified, then flash.",
      "Paperwork others can build from: BOMs, harness and one-line diagrams, I/O lists, FMEA and test reports.",
    ],
    jobs: {
      "Nittany Motorsports (Penn State FSAE)": [
        "Designed a 4-layer mixed-signal STM32 board in KiCad with high-voltage isolation, 24 V distribution and multi-rail DC-DC conversion; picked the power and isolation parts through trade studies.",
        "Sized wire and fuses, and drew the one-line power distribution, grounding scheme and wiring harness.",
        "Took boards through fabrication, hand assembly, bring-up, temperature testing and fitting to the car, which passed FSAE electrical tech inspection.",
      ],
    },
    story: "nittany-motorsports",
    numbers: [["nittany-motorsports", 0], ["sorting-cell", 1], ["nittany-motorsports", 2]],
    skills: {
      "Design": ["KiCad", "Altium", "SPICE", "DC-DC power", "HV/LV isolation", "Component selection", "BOMs"],
      "Bench": ["Oscilloscope", "Logic analyzer", "Spectrum analyzer", "Bench supplies", "SMD soldering", "LabVIEW"],
      "Wiring and CAD": ["RapidHarness", "SolidWorks", "AutoCAD"],
      "Controls and digital": ["STM32", "ESP32", "CAN", "CODESYS", "Simulink", "Verilog", "VHDL"],
    },
    notes: "The car and the training cell were team projects; I owned the electrical work described here. The processor was simulated and synthesized, not run on an FPGA.",
    more: ["gas-turbine-governor", "telemetry-gateway"],
  },
  {
    id: "software", line: "software", title: "Software",
    intro: "I build services, data pipelines and Linux apps: a Spring Boot ground station deployed to AWS, a football model that retrains and republishes itself, and a C++ camera viewer. At Outlier, my root-cause work cut flaky tests 30%.",
    projects: ["ground-station", "xvalue", "qt-camera-viewer"],
    does: [
      "Backend services in Java and Spring Boot: TCP ingest, PostgreSQL, and a documented REST API.",
      "Data pipelines in Python: 14 steps and ten sources behind one schema, mirrored to SQLite.",
      "Deployment: Docker images, Ansible playbooks, and a single-node k3s cluster on AWS managed by Rancher.",
      "Tests and CI: JUnit 5 with a real PostgreSQL through Testcontainers, pytest, and GitHub Actions.",
      "C++ on Linux: threaded video capture, OpenCV processing and a Qt interface.",
    ],
    jobs: {
      "Outlier": [
        "Developed and validated C/C++ and Python solutions for agentic engineering tasks used to train and evaluate LLMs; wrote unit tests and documentation, and reviewed peers' code.",
        "Built GitHub Actions CI pipelines and Linux test harnesses for C, C++ and Python; root-cause work cut flaky tests 30% and triage time 25%.",
        "Tracked defects in Jira.",
      ],
      "Nittany Motorsports (Penn State FSAE)": [
        "Wrote C firmware for a two-node CAN network: one node read steering angle, wheel speed and brake pressure; the other computed vehicle dynamics and drove the dash and brake lights.",
      ],
    },
    numbers: [["ground-station", 2], ["xvalue", 0], ["ground-station", 1]],
    skills: {
      "Languages": ["Java", "Python", "C++", "C", "SQL", "TypeScript", "Bash"],
      "Backend": ["Spring Boot", "PostgreSQL", "Flyway", "REST", "Maven"],
      "Deployment": ["Docker", "Kubernetes (k3s)", "Rancher", "Ansible", "AWS EC2", "GitHub Actions", "Linux"],
      "Test and data": ["JUnit 5", "Testcontainers", "pytest", "Valgrind", "pandas", "scikit-learn"],
    },
    notes: "The ground station was deployed and demoed on AWS. xValue uses scikit-learn models, not neural networks.",
    more: ["access-log-api", "xsnap", "hwstats", "image-compression"],
  },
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

// The timetable row after graduation; end: null runs it to today.
export const independent = { name: "Independent engineering projects", sub: "Turbine governor, telemetry gateway, ground station, xValue", when: "May 2026 – present", start: "2026-05", end: null, line: "embedded" };

export const education = {
  degree: "B.S. Computer Engineering, minor in Computer Science",
  school: "The Pennsylvania State University",
  when: "Aug 2022 – May 2026",
  start: "2022-08",
  end: "2026-05",
};
