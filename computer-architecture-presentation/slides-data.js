/* ==========================================================================
   SLIDES-DATA.JS — 13 Classroom-Ready Slides
   Topic: Modern Trends in Computer Architecture (BS CS, 5th Semester)
   Speaker Notes: Full Roman Urdu Explanation + Classroom Speaking Guide
   ========================================================================== */

window.SLIDES_DATA = [
  {
    id: 1,
    scene: 'cover_processor',
    layout: 'cover',
    topic: 'Cover',
    eyebrow: 'SILICON NOIR • MODERN COMPUTING',
    title: 'TRENDS IN COMPUTER ARCHITECTURE',
    intro: 'How Modern Technology Is Changing the Way Computers Work',
    meta: 'BS Computer Science  |  Computer Architecture',
    modelId: 'MODEL 01 // FLAGSHIP PROCESSOR',
    modelTitle: 'Modern Silicon Processor',
    modelHint: 'Drag to rotate 360° • Scroll to zoom • Press E to explode',
    components: [],
    notesConcept:
      'Yeh opening slide hai jo audience ka interest build karti hai. Right side par jo 3D processor ghoom raha hai, usmein metallic chip, cyan circuit traces aur orbiting data particles dikhaye gaye hain — yeh symbol hai ke aaj ke processors purane simple chips se kitne advanced ho chuke hain.',
    notesSpeak:
      '"Assalam-o-Alaikum everyone! Aaj meri presentation ka topic hai Trends in Computer Architecture — yani modern technology kis tarah computers ke andar ka design badal rahi hai. Right side par aap aik live 3D processor dekh sakte hain, aur aaj har slide par hum 3D models ke zariye concepts ko visually samjhenge. Chalein sab se pehle basic se start karte hain ke computer architecture hota kya hai."',
    demoCue: '3D Demo Tip: Intro dete waqt chip ko ghoomne dein, chaho to [E] press karke layers explode dikhao, phir Right Arrow dabao.'
  },
  {
    id: 2,
    scene: 'architecture_exploded',
    layout: 'standard',
    topic: 'What Is Computer Architecture?',
    eyebrow: 'FUNDAMENTALS',
    title: 'What Is Computer Architecture?',
    intro:
      "Computer architecture is the way a computer's internal components are designed and organized to work together.",
    bullets: [
      { lead: 'CPU (Central Processing Unit):', text: 'Processes instructions and runs programs.' },
      { lead: 'RAM (Main Memory):', text: 'Temporarily stores active data while programs are running.' },
      { lead: 'Cache:', text: 'Ultra-fast small memory close to the CPU for frequently used data.' },
      { lead: 'Storage & I/O:', text: 'Keeps files long-term and connects keyboards, displays, and networks.' }
    ],
    example:
      'When you open a web browser on your laptop, files load from Storage into RAM, frequently used code moves to Cache, and the CPU executes it.',
    takeaway:
      'A computer is fast only when all internal parts communicate smoothly — not just because of one fast chip.',
    modelId: 'MODEL 02 // SYSTEM ARCHITECTURE',
    modelTitle: 'Exploded Computer Components',
    modelHint: 'Click any 3D part or label below to inspect it',
    components: [
      { id: 'cpu', label: 'CPU', desc: 'The brain of the computer — fetches, decodes, and runs program instructions.' },
      { id: 'cache', label: 'Cache', desc: 'Tiny, super-fast memory sitting right beside the CPU to avoid waiting on RAM.' },
      { id: 'ram', label: 'RAM', desc: 'Temporary workspace holding open apps and active data; clears when powered off.' },
      { id: 'storage', label: 'Storage (SSD)', desc: 'Permanent drive that safely stores your operating system, apps, and files long-term.' },
      { id: 'io', label: 'I/O Bus', desc: 'Input and Output pathways connecting displays, keyboards, Wi-Fi, and USB devices.' }
    ],
    notesConcept:
      'Computer architecture ka matlab hai computer ke andar ke parts (CPU, Cache, RAM, Storage, I/O) kis tarah aapas mein mil kar kaam karte hain. Jab aap koi app kholte hain: data Storage (SSD) se RAM mein aata hai, bar-bar use hone wala data super-fast Cache mein jata hai, aur CPU usay execute karta hai. 3D model mein data packets in sab ke darmiyan flow karte nazar aa rahe hain.',
    notesSpeak:
      '"New trends se pehle basic samajh lete hain. Computer architecture sirf yeh hai ke computer ke internal parts kis tarah organize ho kar aik team ki tarah kaam karte hain. Is 3D model mein dekhein — CPU instructions run karta hai, Cache bilkul us ke paas fast memory hai, RAM active apps rakhti hai aur Storage files save rakhti hai. Jaise jab aap Chrome kholte hain to yeh sab mil kar kaam karte hain. Ab dekhte hain ke is classic design ko evolve karne ki zaroorat kyun pari."',
    demoCue: '3D Demo Tip: Bolte waqt 3D model par ya right chips mein CPU, Cache aur RAM par click karo taake woh highlight hon.'
  },
  {
    id: 3,
    scene: 'evolution_morph',
    layout: 'standard',
    topic: 'Why Architecture Is Evolving',
    eyebrow: 'DRIVERS OF CHANGE',
    title: 'Why Is Computer Architecture Evolving?',
    intro: 'Modern applications need more computing power, faster processing, and less energy.',
    bullets: [
      { lead: 'Increasing Data:', text: 'Videos, apps, sensors, and cloud services generate massive amounts of data every second.' },
      { lead: 'Artificial Intelligence:', text: 'AI models require billions of math operations that older CPUs handle slowly.' },
      { lead: 'Higher Performance Demands:', text: 'Users expect instant responses, smooth graphics, and heavy multitasking.' },
      { lead: 'Power Consumption:', text: 'Making one core faster creates too much heat and drains batteries quickly.' }
    ],
    example:
      'A modern smartphone simultaneously records 4K video, runs AI camera enhancements, and stays cool on a pocket-sized battery.',
    takeaway:
      'Because simply increasing clock speed hit a heat limit, engineers had to rethink how processors are built.',
    modelId: 'MODEL 03 // ARCHITECTURAL SHIFT',
    modelTitle: 'Traditional vs. Modern Processor',
    modelHint: 'Toggle below to compare Before and After designs',
    components: [
      { id: 'auto', label: 'Auto Morph', desc: 'Smoothly transitions between a traditional single-engine CPU and a modern multi-unit chip.' },
      { id: 'before', label: 'Before: Traditional', desc: 'Older single-core design: one large general-purpose unit that generates heavy heat at high speeds.' },
      { id: 'after', label: 'After: Modern', desc: 'Modern chip: multiple specialized cores, fast memory blocks, and balanced power delivery.' }
    ],
    notesConcept:
      'Pehle engineers sirf CPU ki clock speed (GHz) barha kar computer fast kar lete the. Lekin zyada speed se chip bohot garam hone lagi aur battery jaldi khatam hone lagi. Sath hi AI aur huge data aa gaya. 3D model mein purana mota single-core chip (garam orange/red) smoothly transform ho kar modern cool multi-unit chip (cyan/violet) ban raha hai.',
    notesSpeak:
      '"Sawal yeh hai ke purane processors ko change karna kyun zaroori tha? Is ki 4 bari wajoohat hain: data bohot barh gaya, AI aa gaya, users ko instant speed chahiye, aur sab se bara issue — power aur heat. Agar aik hi core ki speed barhate rahein to chip overheat ho jati hai. Right par dekhein purana traditional chip kis tarah modern specialized chip mein convert ho raha hai — bilkul waise jaise aaj ka smartphone 4K video aur AI dono cool reh kar chala leta hai. Is evolution ka pehla bara step tha Multi-Core Processors."',
    demoCue: '3D Demo Tip: Pehle "Before: Traditional" click karo, phir "After: Modern" click karke smooth transformation dikhao.'
  },
  {
    id: 4,
    scene: 'multicore_compare',
    layout: 'wide',
    topic: 'Multi-Core Processors',
    eyebrow: 'PARALLEL EXECUTION',
    title: 'Multi-Core Processors',
    intro:
      'A multi-core processor contains multiple processing units that can work on different tasks at the same time.',
    bullets: [
      { lead: 'Multiple Cores on One Chip:', text: 'Instead of one fast worker, a single chip holds 4, 8, or more independent cores.' },
      { lead: 'Independent Execution:', text: 'Each core can read and process its own set of instructions.' },
      { lead: 'True Multitasking:', text: 'Multiple programs — like music, a browser, and a compiler — run side by side.' },
      { lead: 'Better Efficiency:', text: 'Dividing work across cores delivers higher speed without overheating one spot.' }
    ],
    example: 'Intel Core and AMD Ryzen processors inside everyday laptops and desktop PCs.',
    takeaway:
      'Multiple processor cores work on different jobs at the same time, making computers far better at multitasking.',
    modelId: 'MODEL 04 // SINGLE VS. MULTI-CORE',
    modelTitle: 'Single-Core vs. 8-Core Processor',
    modelHint: 'Watch sequential queueing vs. parallel core execution',
    components: [
      { id: 'compare', label: '1-Core vs 8-Core', desc: 'Left: tasks wait in line on a single core. Right: 8 cores light up together handling tasks simultaneously.' },
      { id: 'focus8', label: 'Focus 8-Core Chip', desc: 'Close-up of an 8-core processor showing independent cores lighting up as separate tasks arrive.' }
    ],
    notesConcept:
      'Single-core CPU aise hai jaise supermarket mein sirf aik checkout counter ho — sab tasks line mein wait karte hain. Multi-core mein aik hi chip ke andar 4, 8 ya zyada independent counters (cores) hotay hain jo alag-alag kaam aik sath karte hain. 3D scene mein left chip par tasks line mein wait kar rahe hain jabke right side ke 8 cores aik sath light up ho kar kaam khatam kar rahe hain.',
    notesSpeak:
      '"Multi-core ka concept samajhna bohot asaan hai. Right side par comparison dekhein: left par single-core processor hai jahan saare tasks line mein wait kar rahe hain. Lekin us ke sath 8-core processor mein 8 alag cores aik hi waqt mein alag tasks process kar rahe hain. Isi wajah se Intel Core aur AMD Ryzen laptops par aap aik sath VS Code, browser aur music smoothly chala sakte hain. Lekin jab baat Artificial Intelligence ki aati hai to normal CPU cores bhi kaafi nahi hotay — wahan AI Accelerators aate hain."',
    demoCue: '3D Demo Tip: Left ke single-core queue aur right ke 8 glowing cores ki taraf ishara karo; phir "Focus 8-Core Chip" click karke zoom dikha sakte ho.'
  },
  {
    id: 5,
    scene: 'ai_accelerators',
    layout: 'wide',
    topic: 'AI Accelerators',
    eyebrow: 'SPECIALIZED SILICON',
    title: 'AI Accelerators',
    intro:
      'AI accelerators are special processors designed to perform artificial intelligence calculations efficiently.',
    bullets: [
      { lead: 'CPU (Central Processing Unit):', text: 'Built for general-purpose tasks, quick decisions, and running the OS.' },
      { lead: 'GPU (Graphics Processing Unit):', text: 'Uses thousands of small cores to handle many math calculations simultaneously.' },
      { lead: 'NPU (Neural Processing Unit):', text: 'Purpose-built matrix hardware designed specifically for low-power AI tasks.' },
      { lead: 'Specialized Roles:', text: 'CPUs, GPUs, and NPUs complement each other — they are not interchangeable.' }
    ],
    example:
      'Data center GPUs train large AI models, while built-in smartphone NPUs run face unlock and live translation locally.',
    takeaway:
      'Different jobs need different silicon: CPUs manage logic, GPUs power parallel math, and NPUs accelerate everyday AI.',
    modelId: 'MODEL 05 // CPU • GPU • NPU',
    modelTitle: 'Three Specialized Processors',
    modelHint: 'Click CPU, GPU, or NPU in 3D or below to compare',
    components: [
      { id: 'all', label: 'Show All Three', desc: 'Compare all three processors side by side — each optimized for a distinct computing job.' },
      { id: 'cpu', label: 'CPU', desc: 'Few powerful cores with smart control logic — best for general-purpose apps and sequential decisions.' },
      { id: 'gpu', label: 'GPU', desc: 'Large grid of parallel cores — excels at graphics and heavy simultaneous math for AI training.' },
      { id: 'npu', label: 'NPU', desc: 'Compact neural matrix engine — runs AI inference tasks like voice and camera AI using very little power.' }
    ],
    notesConcept:
      'Teeno processors alag maqsad ke liye bane hain aur aik doosre ka replacement nahi hain: (1) CPU mein kam lekin smart cores hotay hain jo OS aur logic chalate hain. (2) GPU mein chhotay parallel cores ka bara grid hota hai jo AI training aur graphics ki heavy math aik sath karta hai. (3) NPU aik compact neural matrix chip hai jo phone/laptop mein kam bijli par AI features (face unlock, voice, camera) chalati hai.',
    notesSpeak:
      '"AI ke liye engineers ne specialized chips banayi hain jinhein AI Accelerators kehte hain. Right par aap teen alag 3D processors dekh rahe hain — CPU, GPU aur NPU. Yaad rakhein yeh teeno aik doosre ka replacement nahi balkeh apna alag role play karte hain: CPU general control aur OS chalata hai, GPU thousands of parallel math calculations ke liye best hai jaise AI training servers mein, aur NPU smartphones mein kam battery use karke camera AI aur face unlock chalata hai. Kam battery se yaad aaya — agla trend hai Energy-Efficient Architecture."',
    demoCue: '3D Demo Tip: Bolte waqt bari-bari CPU, phir GPU, aur phir NPU chip par click karo taake har processor alag se highlight ho.'
  },
  {
    id: 6,
    scene: 'energy_efficiency',
    layout: 'wide',
    topic: 'Energy-Efficient Architecture',
    eyebrow: 'PERFORMANCE PER WATT',
    title: 'Energy-Efficient Architecture',
    intro: 'Modern processors are designed to deliver good performance while consuming less electricity.',
    bullets: [
      { lead: 'Lower Power Draw:', text: 'Smart power gating (shutting off idle parts) avoids wasting electricity.' },
      { lead: 'Less Heat Produced:', text: 'Cooler chips run quieter without loud fans or sudden speed drops.' },
      { lead: 'Longer Battery Life:', text: 'Laptops and phones can now run all day on a single charge.' },
      { lead: 'Mobile-First Design:', text: 'Combining fast cores with small efficiency cores matches power to each task.' }
    ],
    example: 'ARM-based smartphone processors and Apple Silicon chips inside modern laptops.',
    takeaway:
      'Today, great computer architecture is measured by performance per watt — not raw speed at any energy cost.',
    modelId: 'MODEL 06 // THERMAL & BATTERY',
    modelTitle: 'High-Power vs. Energy-Efficient Chip',
    modelHint: 'Compare rising heat waves, temperature columns, and battery bars',
    components: [
      { id: 'both', label: 'Side-by-Side', desc: 'Left: high-power chip radiates strong heat and drains its battery fast. Right: efficient chip stays cool with lasting battery.' },
      { id: 'efficient', label: 'Efficient Design', desc: 'Uses lower voltage and shuts down unused circuits to keep temperature low and extend battery life.' }
    ],
    notesConcept:
      'Aaj sirf speed important nahi, balkeh "Performance per Watt" (kam bijli mein zyada kaam) sab se ahem hai. Efficient chips mein jab koi part use nahi ho raha hota to usay power-gate (off) kar diya jata hai, aur chhotay efficiency cores halke kaam chalate hain. 3D scene mein left chip se orange heat waves nikal rahi hain, temperature high hai aur battery gir rahi hai — jabke right efficient chip thandi (cool cyan) hai aur battery full hai.',
    notesSpeak:
      '"Pehle sirf yeh dekha jata tha ke processor kitna fast hai, chahe kitni hi bijli aur cooling fan lag jaye. Aaj priority hai energy efficiency — yani kam electricity mein achi performance. 3D comparison mein dekhein: left side ka high-power chip zyada heat waves bana raha hai aur us ki battery jaldi drain ho rahi hai, jabke right side ka energy-efficient design cool rehta hai aur battery lamba chalti hai. ARM processors aur Apple Silicon is ki best examples hain. Ab dekhte hain ke manufacturers bare chips ko chhote hisson mein kaise todte hain."',
    demoCue: '3D Demo Tip: Left chip ki uthti hui heat waves, high thermometer aur girti battery ko right ke cool chip se compare karke dikhao.'
  },
  {
    id: 7,
    scene: 'chiplet_assembly',
    layout: 'standard',
    topic: 'Chiplet-Based Architecture',
    eyebrow: 'MODULAR PACKAGING',
    title: 'Chiplet-Based Architecture',
    intro:
      'Instead of building one large processor, manufacturers can combine several smaller chips into one package.',
    bullets: [
      { lead: 'Specialized Chiplets:', text: 'Different small chips (chiplets) focus on specific jobs like computing or memory control.' },
      { lead: 'Working Together:', text: 'High-speed internal pathways connect the chiplets so they act like one processor.' },
      { lead: 'Flexible Product Design:', text: 'Companies can add more compute chiplets to scale from laptops up to servers.' },
      { lead: 'Better Manufacturing Yield:', text: 'Smaller chips have fewer factory defects, reducing wasted silicon.' }
    ],
    example: 'AMD Ryzen desktop and EPYC server processors combine separate compute and I/O chiplets.',
    takeaway:
      'Building processors like precision Lego blocks makes advanced chips more flexible and practical to manufacture.',
    modelId: 'MODEL 07 // CHIPLET ASSEMBLY',
    modelTitle: 'Modular Multi-Chiplet Package',
    modelHint: 'Press E or toggle below to explode and assemble chiplets',
    components: [
      { id: 'computeA', label: 'Compute Chiplet A', desc: 'Small high-speed silicon die dedicated to CPU processing cores.' },
      { id: 'computeB', label: 'Compute Chiplet B', desc: 'Second compute tile paired seamlessly to double core count.' },
      { id: 'iodie', label: 'I/O & Memory Die', desc: 'Central hub managing RAM connections, USB, and graphics links.' },
      { id: 'interposer', label: 'Package Substrate', desc: 'Shared base connecting all chiplets with ultra-fast microscopic wires.' }
    ],
    notesConcept:
      'Aik bohot bara single silicon chip banana mehenga aur risky hota hai kyunki factory mein aik chhota sa defect pura chip kharab kar deta hai. Is ka hal hai Chiplets: chhotay-chhotay separate chips (Compute chiplets aur I/O die) bana kar aik base par Lego blocks ki tarah jor dena. 3D model mein chiplets smoothly alag ho kar phir aik complete processor ban rahe hain.',
    notesSpeak:
      '"Aik bohot bara monolithic chip banana bohot mehenga parta hai kyunki aik chhoti si ghalti se pura chip zaya ho jata hai. Is liye ab Chiplet Architecture use hoti hai — yani aik bare chip ke bajaye kai chhote specialized chips bana kar aik hi package mein connect kar diye jate hain, bilkul Lego blocks ki tarah. 3D model mein dekhein Compute Chiplets aur I/O Die mil kar aik complete processor bana rahe hain, jaise AMD Ryzen processors mein hota hai. Chiplets chips ko side-by-side jortay hain — lekin agar hum unhein upar-neeche stack kar dein to kya hoga?"',
    demoCue: '3D Demo Tip: [E] press karke chiplets ko explode hold karo, Compute Chiplet A / I/O Die click karo, phir dobara [E] se jor do.'
  },
  {
    id: 8,
    scene: 'stacking_3d',
    layout: 'wide',
    topic: '3D Chip & Memory Stacking',
    eyebrow: 'VERTICAL INTEGRATION',
    title: '3D Chip and Memory Stacking',
    intro:
      '3D stacking places multiple chip or memory layers on top of each other to save space and improve data communication.',
    bullets: [
      { lead: 'Vertical Layers:', text: 'Memory or logic slices are stacked like floors in a skyscraper instead of spread flat.' },
      { lead: 'Shorter Data Travel:', text: 'Signals travel straight up and down microscopic vertical wires, reducing delay.' },
      { lead: 'Higher Memory Bandwidth:', text: 'Bandwidth (data transfer speed) jumps dramatically when memory sits right beside compute.' },
      { lead: 'Space & Energy Savings:', text: 'Shorter connections save board space and use less energy per bit moved.' }
    ],
    example: 'High Bandwidth Memory (HBM) stacked right next to modern AI and graphics processors.',
    takeaway:
      'Going upward in 3D breaks the speed limit of flat circuit boards by shrinking the distance data must travel.',
    modelId: 'MODEL 08 // FLAT VS. 3D STACKED',
    modelTitle: '2D Flat Layout vs. 3D Stacked Memory',
    modelHint: 'Press E to expand the vertical memory layers',
    components: [
      { id: 'compare', label: 'Flat vs. Stacked', desc: 'Left: flat memory requires long horizontal wiring. Right: 3D stacked layers pass data rapidly straight up and down.' },
      { id: 'stack', label: 'Inspect 3D Stack', desc: 'Multiple DRAM layers connected by vertical channels (Through-Silicon Vias) for very high bandwidth.' }
    ],
    notesConcept:
      'Agar memory chips ko flat board par door-door rakha jaye to data ko lamba rasta tay karna parta hai (slow + zyada energy). 3D Stacking mein memory layers ko aik building ke floors ki tarah aik doosre ke upar rakh kar vertical microscopic wires (Through-Silicon Vias) se jor diya jata hai. 3D scene mein left par slow flat board hai aur right par fast vertical 3D HBM tower hai.',
    notesSpeak:
      '"Isko aise samjhein jaise aik flat zameen par door-door ghar bane hon banaam aik multi-story building jismein fast lifts lagi hon. Left par flat 2D layout hai jahan data ko lamba horizontal safar karna parta hai. Right par 3D Stacked Memory hai — jaise High Bandwidth Memory (HBM) — jahan layers aik doosre ke upar stacked hain aur data seedha upar-neeche super-fast travel karta hai. Yeh space bhi bachata hai aur speed bhi barhata hai. Ab chip se bahar nikal kar dekhte hain ke hazaron computers internet par mil kar kaise kaam karte hain."',
    demoCue: '3D Demo Tip: [E] press karke right side ke 3D memory layers ko upar kholo taake andar ke glowing vertical channels saaf nazar aayein!'
  },
  {
    id: 9,
    scene: 'cloud_distributed',
    layout: 'wide',
    topic: 'Cloud & Distributed Computing',
    eyebrow: 'GLOBAL SCALE ARCHITECTURE',
    title: 'Cloud and Distributed Computing',
    intro: 'Cloud computing allows users to access computing power and storage through the internet.',
    bullets: [
      { lead: 'Remote Data Centers:', text: 'Files and applications run on powerful servers hosted in specialized facilities.' },
      { lead: 'Shared Workloads:', text: 'Distributed computing splits big jobs across many connected servers working together.' },
      { lead: 'On-Demand Scaling:', text: 'Organizations can add or reduce computing power within minutes as traffic changes.' },
      { lead: 'Access Anywhere:', text: 'A lightweight laptop or phone can tap into massive supercomputer-level resources.' }
    ],
    example: 'AWS (Amazon Web Services), Google Cloud, and Microsoft Azure powering streaming, apps, and AI.',
    takeaway:
      'Modern computer architecture extends beyond your device — the network itself now connects you to global compute.',
    modelId: 'MODEL 09 // CLOUD TOPOLOGY',
    modelTitle: 'Laptop ↔ Internet ↔ Server Racks',
    modelHint: 'Cyan requests travel to the cloud; violet responses return',
    components: [
      { id: 'laptop', label: 'User Laptop', desc: 'Sends a lightweight request over the internet instead of doing heavy work locally.' },
      { id: 'cloud', label: 'Internet / Cloud Node', desc: 'Routes requests securely to available data center servers around the world.' },
      { id: 'servers', label: 'Server Racks', desc: 'Connected clusters of computers that share workloads and store data reliably.' }
    ],
    notesConcept:
      'Aaj saara heavy kaam sirf aap ke laptop ke andar nahi hota. Cloud computing mein aap ka laptop internet ke zariye request remote data center ko bhejta hai, jahan multiple server racks mil kar (distributed way mein) workload share karte hain aur result wapis bhej dete hain. 3D model mein cyan packets laptop se cloud aur 3 server racks tak ja rahe hain aur violet packets result wapis la rahe hain.',
    notesSpeak:
      '"Modern architecture sirf aap ke laptop tak mehdood nahi rahi. Is 3D model ko follow karein: aap ke laptop se aik cyan request internet cloud node ke zariye door rakhe server racks tak jati hai, wahan multiple servers mil kar heavy kaam divide karte hain, aur violet response foran aap ki screen par wapis aa jata hai. AWS, Google Cloud aur Microsoft Azure isi tarah humein on-demand computing power dete hain. Agla trend bohot interesting hai — kya har koi apna custom processor design kar sakta hai?"',
    demoCue: '3D Demo Tip: Cyan request ka path laptop se cloud aur server racks tak dikhao, phir User Laptop / Server Racks chips click kar sakte ho.'
  },
  {
    id: 10,
    scene: 'riscv_custom',
    layout: 'wide',
    topic: 'RISC-V Architecture',
    eyebrow: 'OPEN-STANDARD ISA',
    title: 'RISC-V Architecture',
    intro:
      'RISC-V is an open-standard instruction set (processor language) that allows designers to create customized processors.',
    bullets: [
      { lead: 'Open Standard:', text: 'Unlike closed proprietary designs, anyone can study, teach, and build chips using RISC-V.' },
      { lead: 'Modular & Flexible:', text: 'Designers start with a clean base core and add only the extra modules they need.' },
      { lead: 'Application-Specific:', text: 'Chips can be tailored for sensors, smart devices, research, or specialized accelerators.' },
      { lead: 'Growing Ecosystem:', text: 'Widely adopted in universities, embedded systems, and modern hardware startups.' }
    ],
    example:
      'Custom IoT microcontrollers, university research processors, and specialized storage or AI controller chips.',
    takeaway:
      'An open processor language gives engineers the freedom to customize hardware for specific problems rather than accepting one fixed design.',
    modelId: 'MODEL 10 // FIXED VS. CUSTOMIZABLE',
    modelTitle: 'Modular RISC-V Processor',
    modelHint: 'Toggle modules below to customize the RISC-V chip live',
    components: [
      { id: 'vector', label: '+ Vector Math', desc: 'Adds parallel math instructions for multimedia, graphics, and AI workloads.' },
      { id: 'security', label: '+ Security', desc: 'Adds hardware encryption support to protect data safely.' },
      { id: 'ai', label: '+ Custom AI', desc: 'Adds custom instructions tailored for lightweight machine learning.' },
      { id: 'float', label: '+ Floating Point', desc: 'Adds precise decimal arithmetic for scientific and engineering apps.' }
    ],
    notesConcept:
      'Instruction set (ISA) processor ki zubaan hoti hai. Pehle sirf chand companies (x86, ARM) ki proprietary zubaanein chalti thein. RISC-V aik open standard hai — matlab universities aur engineers apni zaroorat ke mutabiq modules add ya remove kar ke custom chip design kar sakte hain. (Note: Chip manufacture karne par cost phir bhi aati hai aur yeh automatically fast nahi hota, lekin customization bohot powerful hai). 3D mein left par fixed band block hai aur right par modular RISC-V core hai.',
    notesSpeak:
      '"Har processor aik language samajhta hai jisay Instruction Set kehte hain. RISC-V aik open-standard instruction set hai — matlab fixed proprietary design lene ke bajaye designers apni zaroorat ke hisaab se custom processor bana sakte hain. Right par dekhein: left side par aik fixed locked chip hai, jabke right side par RISC-V core hai jismein main live modules add ya remove kar sakta hoon — jaise Security, Vector Math ya Custom AI. Yeh embedded systems aur university research mein bohot popular ho raha hai. Ab chalte hain 2 futuristic computing trends ki taraf — sab se pehle Quantum Computing."',
    demoCue: '3D Demo Tip: Classroom mein live "+ Floating Point" aur "+ Security" buttons click karo — 3D modules foran appear aur disappear honge!'
  },
  {
    id: 11,
    scene: 'quantum_processor',
    layout: 'standard',
    topic: 'Quantum Computing',
    eyebrow: 'FUTURE PARADIGM',
    title: 'Quantum Computing',
    intro:
      'Quantum computers use quantum bits, called qubits, to process information using principles of quantum physics.',
    bullets: [
      { lead: 'Classical Bits vs. Qubits:', text: 'Normal computers store bits as strictly 0 or 1; qubits can represent complex quantum states.' },
      { lead: 'Connected Qubit Networks:', text: 'Linked qubits (entanglement) allow quantum systems to explore many possibilities together.' },
      { lead: 'Targeted Problem Solving:', text: 'May help solve very specific hard problems like molecular simulation and optimization.' },
      { lead: 'Works Alongside Normal PCs:', text: 'Quantum systems will not replace everyday laptops or speed up every normal program.' }
    ],
    example: 'IBM Quantum research systems accessed by scientists and universities through the cloud.',
    takeaway:
      'Quantum computers are specialized scientific machines built for problems classical computers struggle to solve — not replacements for normal PCs.',
    modelId: 'MODEL 11 // QUANTUM PROCESSOR',
    modelTitle: 'Qubit Lattice & Quantum States',
    modelHint: 'Glowing qubits linked by quantum pathways & orbiting state particles',
    components: [
      { id: 'cryo', label: 'Cooling Structure', desc: 'Multi-stage metallic structure keeping sensitive qubits extremely cold and stable.' },
      { id: 'qubits', label: 'Qubit Network', desc: 'Interconnected quantum bits linked together so their states influence one another.' },
      { id: 'states', label: 'Quantum States', desc: 'Animated spheres illustrating how qubits hold rich quantum states rather than a simple 0 or 1.' }
    ],
    notesConcept:
      'Normal computers bits use karte hain jo aik waqt mein ya 0 hotay hain ya 1. Quantum computers "Qubits" use karte hain jo quantum physics ke rules follow karke complex states represent kar sakte hain. Yeh normal laptops ki jagah nahi lenge aur har app ko fast nahi karte — balkeh khaas mushkil scientific problems (medicine/chemistry simulation, optimization) ke liye research ho rahi hai. 3D model mein cooling stages, quantum state sphere aur connected qubits dikhaye gaye hain.',
    notesSpeak:
      '"Quantum computing ko simple rakhte hain. Hamare normal computers sirf 0 ya 1 bits par kaam karte hain, jabke quantum computers qubits use karte hain jo quantum physics ke zariye rich states hold kar sakte hain. Right par 3D quantum processor dekhein: upar cooling structure hai, beech mein quantum states sphere aur neeche connected qubits ka network hai. IBM Quantum jaise systems scientists cloud ke zariye research ke liye use karte hain. Yaad rakhein yeh normal computers ko replace nahi karenge balkeh sirf specific hard problems solve karenge. Agla future trend insaani dimagh se inspired hai."',
    demoCue: '3D Demo Tip: Cooling Structure, Qubit Network, aur Quantum States chips par click karke har layer ko briefly highlight karo.'
  },
  {
    id: 12,
    scene: 'neuromorphic_brain',
    layout: 'standard',
    topic: 'Neuromorphic Computing',
    eyebrow: 'BRAIN-INSPIRED SILICON',
    title: 'Neuromorphic Computing',
    intro: 'Neuromorphic computing designs computer systems inspired by how the human brain works.',
    bullets: [
      { lead: 'Brain-Inspired Structure:', text: 'Instead of separating CPU and memory, artificial neurons and memory sit right together.' },
      { lead: 'Artificial Neurons & Connections:', text: 'Nodes pass quick electrical signals (spikes) across connected pathways.' },
      { lead: 'Event-Driven Efficiency:', text: 'Neurons stay quiet and save power until new information actually arrives.' },
      { lead: 'Active Research Frontier:', text: 'Explored for robotics, smart sensors, and ultra-low-power intelligent devices.' }
    ],
    example: 'Intel Loihi research processors designed to mimic biological neural networks in silicon.',
    takeaway:
      'By mimicking how the human brain communicates only when needed, neuromorphic hardware aims for smarter, ultra-efficient computing.',
    modelId: 'MODEL 12 // NEURAL NETWORK',
    modelTitle: 'Brain-Inspired Spiking Network',
    modelHint: 'Click any node or button below to fire a neural signal wave',
    components: [
      { id: 'pulse', label: 'Send Neural Signal', desc: 'Fires a fresh electrical signal cascade through the brain-inspired network.' },
      { id: 'neurons', label: 'Artificial Neurons', desc: 'Nodes that illuminate and consume energy only when incoming signals activate them.' },
      { id: 'synapses', label: 'Synaptic Pathways', desc: 'Connections carrying signals directly between neighboring neurons without a central bottleneck.' }
    ],
    notesConcept:
      'Insaani dimagh sirf ~20 watts power par itna smart kaam karta hai kyunki is mein CPU aur RAM alag-alag nahi hotay, aur neurons tabhi active hotay hain jab koi signal aaye. Neuromorphic chips (jaise Intel Loihi) isi structure ko silicon par copy karti hain. 3D model aik simplified brain network hai jismein signals pathways par travel karke connected nodes ko tabhi light up karte hain jab zaroorat ho.',
    notesSpeak:
      '"Sochain insaani dimagh sirf aik chhote bulb jitni bijli par itni bari intelligence chala leta hai. Neuromorphic computing isi idea ko hardware mein la rahi hai — yahan artificial neurons aur connections banaye jate hain jo sirf tab active hotay hain jab koi naya signal aaye, baqi waqt power save karte hain. Right side par yeh 3D brain-inspired network dekhein, main yahan signal fire karta hoon to dekhein nodes kis tarah light up hotay hain. Intel Loihi is ki mashoor research example hai. Ab aate hain aakhri slide aur conclusion par."',
    demoCue: '3D Demo Tip: Bolte waqt "Send Neural Signal" button ya direct 3D brain nodes par click karo — poora network flash hoga!'
  },
  {
    id: 13,
    scene: 'future_convergence',
    layout: 'conclusion',
    topic: 'The Future of Computing',
    eyebrow: 'CONCLUSION & OUTLOOK',
    title: 'THE FUTURE OF COMPUTING',
    intro:
      'Computer architecture is continuously evolving. Modern innovations are making computers faster, smarter, and more efficient.',
    bullets: [
      { lead: 'Smarter AI Processors:', text: 'Specialized engines built directly into everyday phones, laptops, and servers.' },
      { lead: 'More Efficient Chips:', text: 'Higher real-world performance while using less electricity and generating less heat.' },
      { lead: 'Faster Stacked Memory:', text: '3D-stacked memory and chiplet packages shrinking data travel distances.' },
      { lead: 'Advanced New Paradigms:', text: 'Open RISC-V designs, global cloud clusters, neuromorphic silicon, and quantum research.' }
    ],
    example:
      'Tomorrow’s computing combines your efficient local device, specialized AI silicon, and massive cloud systems seamlessly.',
    takeaway:
      'Understanding computer architecture helps us build software and hardware ready for the next generation of technology.',
    closing: 'THANK YOU!',
    closingSub: 'Questions & Discussion  •  Press G to revisit any 3D model',
    modelId: 'MODEL 13 // CONVERGENCE ENGINE',
    modelTitle: 'Unified Future Computing System',
    modelHint: 'All modern trends converging — press H for full-screen 3D view',
    components: [],
    notesConcept:
      'Yeh final summary slide hai. Aaj ka future kisi aik single technology ka nahi, balkeh in sab ke combination ka hai: multi-core + AI accelerators + energy efficiency + chiplets + 3D stacking + cloud + RISC-V + quantum & neuromorphic research. 3D model in sab elements ko aik unified future computing system mein combine karke dikha raha hai.',
    notesSpeak:
      '"To conclude: computer architecture lagatar evolve ho rahi hai. Aane wale waqt mein computing ka matlab hai smarter AI processors, kam bijli par chalne wale efficient chips, 3D stacked fast memory, open RISC-V designs, aur cloud, quantum aur neuromorphic jaisi nayi technologies ka milap — bilkul is unified 3D future processor ki tarah. As CS students, in trends ko samajhna humein behtar software aur systems banane mein madad deta hai. Thank you so much for listening! Agar aap ka koi sawal hai to main khushi se answer karunga."',
    demoCue: '3D Demo Tip: Q&A ke waqt [H] press karke full-screen 3D Future Processor dikhao, ya [G] se kisi bhi slide ke 3D model par wapis jao!'
  }
];
