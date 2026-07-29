/**
 * Single source of truth for everything on the site.
 *
 * Every component under src/components reads from this file — nothing is
 * hardcoded in JSX. To update the portfolio (new job, new project, new
 * contact info, etc.) edit the values below and save; no other file needs
 * to change.
 *
 * `npm run import-resume` can draft the `education`, `skills`,
 * `experience`, and `projects` content from a new resume PDF into
 * scripts/imported-resume.json — see the README for usage. It never
 * writes to this file directly (PDF text extraction can't reliably
 * split e.g. "Nittany Motorsports State College, PA" into company vs.
 * location, so that draft needs a human to finish it); the `profile`,
 * `hero`, `now`, and `about` sections are hand-written voice/copy and
 * aren't covered by the importer at all.
 */

const resume = {
  profile: {
    name: 'Avie Vasantlal',
    role: 'Embedded Systems Engineer',
    school: "Penn State '26",
    location: 'Suffield, CT',
    openToRelocation: true,
    email: 'avasantlal@gmail.com',
    phone: '860-936-2159',
    github: 'https://github.com/vsntll',
    linkedin: 'https://linkedin.com/in/avasantlal',
  },

  nav: [
    { label: 'Experience', href: '/experience' },
    { label: 'Projects', href: '/projects' },
    { label: 'Now', href: '/now' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],

  hero: {
    eyebrow: 'Embedded Systems · Firmware · PCB Design',
    // Headline reads "Hi, I'm {profile.name's first word} — a(n) {title}."
    // and cycles through this list (see components/RotatingTitle.jsx).
    // The a/an article is computed automatically from each title's first
    // letter, so just list titles — no need to write the article in.
    // Keep each title short (~16 chars) — the box reserves space for one
    // line only, and a long title wrapping to two lines would reflow
    // the page on every rotation.
    titles: [
      'Embedded Engineer',
      'Firmware Engineer',
      'PCB Designer',
      'Systems Engineer',
      'RTOS Developer',
    ],
    subhead:
      'Computer Engineering graduate from Penn State (May 2026). I work ' +
      'end-to-end across ESP32 / FreeRTOS firmware, mixed-signal PCB ' +
      'design, board bring-up, embedded Linux and industrial protocols ' +
      '— Modbus, CAN, SPI, I²C, UART.',
    tag: "Penn State · CMPE '26 · Open to relocation",
    primaryCta: { label: 'View Projects', href: '/projects' },
    secondaryCta: { label: 'Get in Touch', href: '/contact' },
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

  projects: [
    {
      id: 'rtos-kernel',
      title: 'RTOS Kernel From Scratch',
      start: 'Feb 2026',
      end: 'Jul 2026',
      stack: ['C', 'ARM Cortex-M4 Assembly', 'ROS2/DDS', 'QEMU/Renode', 'Gazebo'],
      tags: ['rtos', 'real-time', 'ros2'],
      // This project has its own full case-study page (static HTML,
      // preserved as-is in public/projects/) instead of the generic
      // ProjectPage template. Projects.jsx links straight there; if
      // someone lands on the SPA route directly, ProjectPage redirects.
      externalUrl: '/projects/rtos-kernel.html',
      summary:
        'Built a preemptive, priority-based RTOS kernel in C from first ' +
        'principles — task/stack representation, context switching, ' +
        'a timer-driven preemptive scheduler, and blocking ' +
        'synchronization primitives with priority inheritance. Ported the ' +
        'context-switch core to real Cortex-M4 assembly and implemented ' +
        'the Micro XRCE-DDS client protocol from scratch to interoperate ' +
        'with an unmodified ROS2 agent, verified under 35% induced ' +
        'packet loss, then closed the loop in Gazebo with a YOLOv8 ' +
        'detector and diff-drive controller.',
      // Full detail shown on the project's own page (/projects/:id).
      bullets: [
        'Built a preemptive, priority-based RTOS kernel in C from first ' +
          'principles — task/stack representation, context switching ' +
          '(POSIX ucontext.h), a timer-driven preemptive scheduler ' +
          '(setitimer/SIGALRM), and blocking synchronization primitives ' +
          '(mutex with priority inheritance, semaphore, message queue) to ' +
          'resolve priority inversion; hardened with a 7-suite regression ' +
          'harness, stack-canary guards, and AddressSanitizer/UBSan ' +
          'validation.',
        'Ported the context-switch core to real Cortex-M4 assembly ' +
          '(PendSV Handler/SysTick, booted under QEMU/Renode) and ' +
          'implemented the Micro XRCE-DDS client protocol from scratch ' +
          '(serial framing, CDR serialization, session/entity layer) to ' +
          'interoperate with a real, unmodified ROS2 agent — verified ' +
          'live pub/sub, services, actions, and QoS-reliable delivery ' +
          'under 35% induced packet loss.',
        'Extended the stack with an HMAC-SHA256-authenticated secure ' +
          'transport, multi-node scaling (3 concurrent QEMU boards under ' +
          'one agent, zero cross-node leakage), and an automated ' +
          'fault-injection suite (link-kill, packet corruption, crash ' +
          'recovery); benchmarked live against official micro-ROS (p50 ' +
          '6.5ms vs. 0.91ms) to isolate QEMU emulation overhead from ' +
          'protocol performance.',
        'Closed the loop in Gazebo: RTOS-published Twist commands drove ' +
          "a simulated vehicle's diff-drive controller via an unmodified " +
          'ros_gz_bridge, while a pretrained YOLOv8 detector published ' +
          'live vision_msgs/Detection2DArray from a simulated camera ' +
          'feed — CDR output verified byte-exact against real rclpy ' +
          'serialization.',
      ],
    },
    {
      id: 'telemetry-gateway',
      title: 'Embedded Telemetry Gateway',
      start: 'Jun 2026',
      end: 'Jun 2026',
      stack: ['C', 'Renode', 'ARM Cortex-M4', 'Robot Framework'],
      tags: ['firmware', 'uart', 'telemetry'],
      externalUrl: '/projects/telemetry-gateway.html',
      summary:
        'Bare-metal C firmware for an ARM Cortex-M4 gateway in the Renode ' +
        'simulator — a UART command shell, a simulated SPI NOR flash ' +
        'interface, and a custom checksummed packet-framing protocol for ' +
        'telemetry. Wrote host-side diagnostic tools and an automated ' +
        'Robot Framework suite exercising every shell command against ' +
        'freshly rebuilt firmware.',
      bullets: [
        'Built bare-metal C firmware for an ARM Cortex-M4 gateway device ' +
          'inside the Renode simulator, bringing up a UART command ' +
          'shell, a simulated SPI NOR flash interface (JEDEC RDID ' +
          'identification handshake), and a second UART reporting ' +
          'telemetry on a fixed interval and on demand.',
        'Designed and implemented a custom checksummed packet-framing ' +
          'protocol over UART for telemetry, and wrote host-side ' +
          'firmware diagnostic and validation tools (TCP bridge, client, ' +
          "and log parser) to relay and decode the device's telemetry " +
          'stream, mirroring a serial-to-Ethernet bridge architecture.',
        'Authored an automated Robot Framework test suite (renode-test) ' +
          'exercising all shell commands end-to-end against freshly ' +
          'rebuilt firmware, plus a one-shot smoke-test script covering ' +
          'the full build/flash/test pipeline; documented the wire ' +
          'protocol and system architecture.',
      ],
    },
    {
      id: 'plc-training-cell',
      title: 'Open-Source PLC Training Cell',
      start: 'Jan 2026',
      end: 'Apr 2026',
      stack: ['ESP32', 'FreeRTOS', 'CODESYS', 'Modbus TCP', 'KiCad', 'Altium', 'RevPi'],
      tags: ['industrial', 'plc', 'iec-61131'],
      externalUrl: '/projects/plc-training-cell.html',
      summary:
        'Industrial control system on ESP32 in C++ under FreeRTOS, with a ' +
        'SPICE/MATLAB-modeled 24V power stage and a production PCBA built ' +
        'in KiCad & Altium. Authored IEC 61131-3 function blocks in ' +
        'CODESYS for real-time control, and deployed a Python ' +
        'computer-vision pipeline on a Raspberry Pi (RevPi) controller ' +
        'that exchanges results with the PLC over Modbus TCP for ' +
        'automated sorting.',
      bullets: [
        'Developed industrial embedded control system firmware on ESP32 ' +
          'in C++ under FreeRTOS for real-time sensor/actuator I/O in an ' +
          'industrial sensor platform; designed and modeled the 24V ' +
          'power stage in SPICE/MATLAB to validate multi-stage DC–DC ' +
          'conversion and opto-isolated I/O prior to fabrication; ' +
          'selected regulator and isolation ICs based on manufacturer ' +
          'datasheets and application notes; built the supporting ' +
          'production-ready PCBA in KiCad & Altium with JST-XH ' +
          'connectorization, and authored IEC 61131-3 function blocks in ' +
          'CODESYS for real-time control.',
        'Deployed the Python computer-vision pipeline on a Raspberry ' +
          'Pi-based (RevPi) Embedded Linux controller, integrating USB ' +
          'camera input and a Random Forest color classifier to detect ' +
          'puck colors and exchange results with the CODESYS Function ' +
          'Block PLC program over Modbus TCP, enabling automated DC ' +
          'motor/servo-based sorting on the conveyor.',
        'Executed system-level integration testing across firmware, ' +
          'PLC, and computer-vision layers, validating end-to-end data ' +
          'flow and actuator response against functional requirements.',
      ],
    },
    {
      id: 'image-compression',
      title: 'Image Compression Analysis Pipeline',
      start: 'Nov 2025',
      end: 'Dec 2025',
      stack: ['Python', 'CUDA', 'CuPy'],
      tags: ['compression', 'gpu', 'signal-processing'],
      externalUrl: '/projects/image-compression.html',
      summary:
        'Implemented and benchmarked wavelet-based and fractal image ' +
        'compression codecs, applying spatial-frequency transforms, ' +
        'quantization, and PSNR/SSIM fidelity analysis across the Kodak ' +
        'and CLIC datasets. Built a hybrid CPU/GPU pipeline with CUDA ' +
        'acceleration and GPU work-stealing for fractal encoding.',
      bullets: [
        'Implemented and benchmarked wavelet-based (multi-resolution ' +
          'frequency decomposition) and fractal (iterative ' +
          'block-matching) image compression codecs, applying signal ' +
          'processing techniques including spatial-frequency ' +
          'transforms, quantization, and PSNR/SSIM fidelity analysis ' +
          'across Kodak and CLIC datasets; generated structured data ' +
          'logs and post-processing scripts to analyze codec ' +
          'performance metrics across all test images.',
        'Engineered a hybrid CPU/GPU parallel pipeline with CUDA ' +
          'acceleration (CuPy), dynamic task scheduling, and GPU ' +
          'work-stealing for fractal encoding; reduced total processing ' +
          'time significantly across 24+ high-resolution images.',
      ],
    },
    {
      id: 'scheduled-processor',
      title: 'Dynamically Scheduled Processor',
      start: 'Apr 2025',
      end: 'May 2025',
      stack: ['C++', 'Shell', 'SimpleScalar'],
      tags: ['cpu-architecture', 'scheduling', 'simulation'],
      externalUrl: '/projects/scheduled-processor.html',
      summary:
        'A C++ framework exploring an 18-dimensional CPU microarchitecture ' +
        'space across SimpleScalar benchmarks, analyzing pipeline widths, ' +
        'scheduling, and memory hierarchies to identify Pareto-optimal ' +
        'designs.',
      bullets: [
        'C++ framework exploring 18D CPU microarchitecture space across ' +
          'SimpleScalar benchmarks; analyzed pipeline widths, ' +
          'scheduling, memory hierarchies.',
        'Identified Pareto-optimal designs developing timing/throughput ' +
          'intuition relevant to FPGA/digital logic.',
      ],
    },
    {
      id: 'memory-allocator',
      title: 'Dynamic Memory Allocator',
      start: 'Feb 2025',
      end: 'Mar 2025',
      stack: ['Embedded C', 'Perl', 'Valgrind', 'GDB'],
      tags: ['memory', 'systems', 'c'],
      externalUrl: '/projects/memory-allocator.html',
      summary:
        'malloc / free / realloc in C with 16-byte alignment, block ' +
        'coalescing, and explicit free-list management. Built a heap ' +
        'consistency checker validating pointer alignment and ' +
        'header/footer invariants, profiled with Valgrind and GDB.',
      bullets: [
        'Implemented malloc/free/realloc in C with 16-byte alignment, ' +
          'block coalescing, and explicit free-list management; ' +
          'benchmarked allocator strategies for throughput and heap ' +
          'utilization against trace-driven workloads.',
        'Built a heap consistency checker validating pointer alignment, ' +
          'header/footer invariants, and block overlap — analogous to ' +
          'embedded firmware memory diagnostics in resource-constrained ' +
          'environments — profiled allocator performance using Valgrind ' +
          'and GDB to identify memory leaks and runtime regressions.',
      ],
    },
    {
      id: 'riscv-pipeline',
      title: '5-Stage Pipelined RISC-V Processor',
      start: 'Oct 2024',
      end: 'Dec 2024',
      stack: ['Verilog'],
      tags: ['risc-v', 'verilog', 'pipeline'],
      externalUrl: '/projects/riscv-pipeline.html',
      summary:
        'A Harvard-style, RISC-like 5-stage pipelined processor in ' +
        'Verilog with separate instruction/data memories, implementing ' +
        'fetch/decode/execute/memory/write-back stages and basic pipeline ' +
        'hazard handling, with supporting testbenches for simulation and ' +
        'verification.',
      bullets: [
        'Designed and implemented a Harvard-style, RISC-like 5-stage ' +
          'pipelined processor in Verilog with separate instruction/data ' +
          'memories and supporting testbenches and scripts for ' +
          'simulation and verification.',
        'Implemented and experimented with instruction fetch/decode, ' +
          'execute, memory, and write-back stages, including basic ' +
          'pipeline hazard handling, to build intuition for FPGA/ASIC ' +
          'microarchitecture.',
      ],
    },
  ],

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
