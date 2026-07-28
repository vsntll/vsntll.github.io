/**
 * Single source of truth for everything on the site.
 *
 * Every component under src/components reads from this file — nothing is
 * hardcoded in JSX. To update the portfolio (new job, new project, new
 * contact info, etc.) edit the values below and save; no other file needs
 * to change.
 *
 * `scripts/import-resume.mjs` can regenerate the `education`, `skills`,
 * `experience`, and `projects` sections from a new resume PDF — see the
 * README for usage. Always review its output before trusting it; the
 * `profile`, `hero`, `now`, and `about` sections are hand-written voice/
 * copy and are not touched by the importer.
 */

const resume = {
  profile: {
    name: 'Avie Vasantlal',
    role: 'Embedded Systems Engineer',
    location: 'Suffield, CT',
    openToRelocation: true,
    email: 'avasantlal@gmail.com',
    phone: '860-936-2159',
    github: 'https://github.com/vsntll',
    linkedin: 'https://linkedin.com/in/avasantlal',
  },

  nav: [
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'Now', href: '#now' },
    { label: 'About', href: '#about' },
  ],

  hero: {
    eyebrow: 'Embedded Systems · Firmware · PCB Design',
    // `emphasis` renders italicized in the accent color between lead/trail.
    headline: {
      lead: 'Embedded systems engineer building firmware, PCBs & ',
      emphasis: 'low-level software',
      trail: ' for real-world hardware.',
    },
    subhead:
      'Computer Engineering graduate from Penn State (May 2026). I work ' +
      'end-to-end across ESP32 / FreeRTOS firmware, mixed-signal PCB ' +
      'design, board bring-up, embedded Linux and industrial protocols ' +
      '— Modbus, CAN, SPI, I²C, UART.',
    tag: "Penn State · CMPE '26 · Open to relocation",
    primaryCta: { label: 'View Projects', href: '#projects' },
    secondaryCta: { label: 'Get in Touch', href: '#contact' },
  },

  // "Now" is a status snapshot, not resume content — it goes stale on its
  // own schedule. Update `updatedAt` whenever you touch this section.
  now: {
    status: 'Open to opportunities',
    headline:
      'Just wrapped a from-scratch preemptive RTOS kernel with real ' +
      'Cortex-M4 assembly and ROS2/DDS interop — now looking for ' +
      'embedded systems / firmware roles.',
    body:
      'Sharpening real-time scheduling, deepening PCB layout in Altium, ' +
      'and exploring Rust for embedded firmware and FPGA microarchitecture.',
    board: [
      { label: 'Firmware / RTOS', state: 'Active', active: true },
      { label: 'PCB layout', state: 'Active', active: true },
      { label: 'Embedded Rust', state: 'Learning', active: false },
      { label: 'Job search', state: 'Active', active: true },
    ],
    updatedAt: 'Jul 2026',
  },

  education: [
    {
      school: 'The Pennsylvania State University',
      location: 'University Park, PA',
      degree: 'B.S. Computer Engineering, Minor in Computer Science',
      start: 'Aug 2022',
      end: 'May 2026',
    },
  ],

  coursework: [
    'Operating Systems',
    'Computer Architecture',
    'Data Structures & Algorithms',
    'Computer Organization & Design',
    'OOP',
    'Concurrent Programming',
    'Embedded Systems',
    'Computer Vision',
  ],

  skills: {
    languages: [
      'C',
      'C++',
      'C#',
      'Java',
      'SQL',
      'Matlab',
      'Python',
      'Perl',
      'JavaScript',
      'RISC-V',
      'Rust',
    ],
    tools: [
      'Linux/Unix',
      'Docker',
      'Valgrind',
      'Jira',
      'FMEA',
      'AWS',
      'POSIX',
      'KiCad',
      'GitHub CI/CD',
      'Altium',
      'ESP32',
      'SolidWorks (2D/Draft)',
      'FreeRTOS',
      'LabVIEW',
      'Kubernetes',
      'GCC',
      'Git',
      'CODESYS',
      'SPICE',
    ],
    protocols: ['Modbus', 'TCP/IP', 'UART', 'SPI', 'CAN', 'I²C', 'ROS2/DDS'],
  },

  about:
    'Computer Engineering graduate with hands-on experience designing and ' +
    'validating ESP32-based embedded hardware for industrial and ' +
    'automotive platforms, including PCB schematic capture and layout, ' +
    'power regulation and DC-DC/isolation circuit design, mixed-signal ' +
    'ADC interfaces, and SPI/UART/CAN peripheral integration — backed ' +
    'by oscilloscope- and logic-analyzer-based signal integrity and ' +
    'EMI/noise-coupling debugging, IC datasheet-driven component ' +
    'selection, and firmware-level diagnostic tooling for hardware ' +
    'bring-up.',

  experience: [
    {
      company: 'Nittany Motorsports',
      role: 'Embedded Systems Engineer Intern',
      location: 'State College, PA',
      start: 'Aug 2023',
      end: 'May 2024',
      bullets: [
        'Designed a 4-layer mixed-signal control PCB in KiCad for a ' +
          'Formula SAE vehicle — HV-LV isolation, 24V power ' +
          'distribution, sensor/actuator I/O, and multi-rail DC-DC ' +
          'conversion — hardened through iterative FMEA-driven QA.',
        'Architected a two-node CAN bus network: the sensor node acquired ' +
          'analog signals and broadcast CAN frames, while the control ' +
          'node parsed them to compute vehicle dynamics, drive the ' +
          'dashboard, and trigger brake lights in real time.',
        'Owned the full firmware and hardware lifecycle from requirements ' +
          'through schematic, layout, fabrication, bring-up, and in-field ' +
          'validation, debugging signal integrity, EMI/noise coupling, ' +
          'and grounding issues with oscilloscopes, logic analyzers, and ' +
          'multimeters.',
        'Selected and validated power ICs against manufacturer datasheets ' +
          'and application notes, coordinating with suppliers and ' +
          'sponsors to source components and maintain fabrication ' +
          'timelines.',
      ],
    },
    {
      company: 'Outlier',
      role: 'Software Engineer — AI Model Augmentation (Hyperion)',
      location: 'San Francisco, CA',
      start: 'May 2025',
      end: 'Aug 2025',
      bullets: [
        'Developed and validated C/C++ and Python embedded firmware ' +
          'solutions for agentic engineering tasks — multi-step code ' +
          'reasoning, tool use, and debugging workflows — managing ' +
          'JIRA workflows for agile sprint tracking.',
        'Built GitHub Actions CI/CD pipelines and reproducible test ' +
          'harnesses for C/C++/Python verification, reducing triage time ' +
          '25% and cutting flaky tests 30%.',
      ],
    },
    {
      company: 'HackPSU',
      role: 'Director of Entertainment',
      location: 'University Park, PA',
      start: 'Dec 2023',
      end: 'Dec 2025',
      bullets: [
        'Managed a 15-person team and $1K+ budget for a 500+ attendee ' +
          'annual hackathon, restructuring hiring and onboarding to ' +
          'improve team ramp time.',
      ],
    },
  ],

  // `featured: true` on the first project renders it as the large card at
  // the top of the Projects section; the rest render as compact rows.
  // Filled in by a follow-up commit.
  projects: [],

  contact: {
    headline: {
      lead: "Let's build something at the ",
      emphasis: 'board',
      trail: ' level.',
    },
  },

  footer: {
    tag: 'Embedded Systems',
    note: 'Built on the bench',
  },
};

export default resume;
