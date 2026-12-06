/* ── DATA ──────────────────────────────────────────────────── */

const EDUCATION_DATA = [
    {
        commit: 'a1b2c3d',
        period: '2017 — 2021',
        institution: 'Boon Lay Garden Primary School',
        stage: 'Primary',
        degree: 'Primary Education',
        desc: 'Scratch was my first programming environment. I learned how a loop, a condition and a few instructions could turn a still character into a game.',
        achievements: [
            'Learned basic computational thinking and logic',
            'Built interactive games and animations with Scratch',
            'Developed a structured, problem-solving mindset'
        ],
        tags: ['Scratch', 'Fundamentals', 'Logic']
    },
    {
        commit: 'e4f5g6h',
        period: '2021 — 2024',
        institution: 'Yuan Ching Secondary School',
        stage: 'Secondary',
        degree: 'Secondary Education (O-Levels)',
        desc: 'I built a 2D accounting game in Scratch, then started learning Unity, C# and Blender on my own. Programming gave me a way to teach through play.',
        achievements: [
            'Learned core programming concepts and OOP',
            'Built a 2D educational accounting game in Scratch',
            'Developed deep passion for interactive design and game systems',
            'Started exploring Unity Engine and C# scripting independently',
            'Trying out Blender for environment design and animations'
        ],
        tags: ['Scratch', 'Game Design', 'Programming', 'OOP', 'Unity', 'C#', 'Blender', 'Self-Learning', 'Passion', 'Initiative']
    },
    {
        commit: 'a7d8e9f',
        period: '2024 — Present',
        institution: 'Nanyang Polytechnic',
        stage: 'Polytechnic',
        degree: 'Diploma in Game Development & Technology',
        desc: 'I moved from scripting characters to building the systems behind them. My coursework has taken me through OpenGL rendering, multiplayer gameplay, XR and console development.',
        achievements: [
            'Mastered Unity Engine and C# scripting',
            'Introduced to graphics programming and OpenGL fundamentals',
            'Gained experience with Unreal Engine and C++',
            'Gained creative and technical skills through level design, shader programming, and AR/XR projects',
            'Built gameplay systems and enemy AI behaviours',
            'Developed a PS5 game with full DualSense integration',
            'Created an AR app using ARCore/Vuforia on Unity',
            'Built 2D and 3D action games on Unity',
            'Worked on team-based 2D and 3D game projects'
        ],
        tags: ['Unity', 'C++', 'C#', 'PS5 SDK', 'ARCore', 'OpenGL', 'Unreal', 'Graphics Programming', 'Self-Learning', 'Passion', 'Initiative'  ]
    }
];

const PROJECTS_DATA = [
    {
        file: 'interactive_storytelling_project.cpp',
        creator: 5,
        title: 'Every Second Count',
        category: 'game',
        reason: 'This project represents my first collaborative group experience at Nanyang Polytechnic, which provided invaluable lessons in teamwork, effective communication, and project coordination. ' +
                'Working alongside my peers allowed me to navigate the complexities of shared development, align different technical perspectives, and collectively problem-solve to bring our vision to life.',
        desc:   'This is a C++ 2D text-based and home/living space exploration game. ' +
                'The game centers around a home environment with interactive furniture, items, and a "Robber" antagonist, ' +
                'suggesting a home defense or detective-style gameplay mechanic.',
        tech: ['C++', 'Text-based', 'Command Prompt', 'System Management'],
        status: 'completed',
        video: 'EverySecondCounts_Trailer.mp4',
        images: ['interactive_story_project.png', 'interactive_story_project_2.png', 'interactive_story_project_3.png', 'interactive_story_project_4.png'],
        year: '2024'
    },
    {
        file: 'computer-graphic-modeling.cpp',
        creator: 1,
        title: 'Computer Graphic Modeling and Animation',
        category: 'engine',
        reason: 'This was my first hands-on OpenGL project.  Unlike Unity or Unreal, OpenGL provides no built-in components, ' +
                'so I learned to work directly with a low-level graphics API, adapt to a new framework, and implement all animation in code using manual interpolation.',
        desc:   'It is a OpenGL application that renders a stylized character scene using custom procedural meshes. ' +
                'Input-driven state machine (idle, flying, summon, attack) animates parts via transform matrices and time-based updates.',
        tech: ['C++', 'OpenGL', 'Graphics'],
        status: 'completed',
        video: '',
        images: ['cgm_a1.png'],
        year: '2024'
    },
    {
        file: 'computer-graphic-modeling.cpp',
        creator: 1,
        title: 'Ever-first OpenGL Game',
        category: 'game',
        reason: "This project marks my first milestone in building a custom 2D game engine from scratch using OpenGL. " +
                "The development process challenged me to architect core engine components for game objects, " +
                "implement advanced procedural shapes, and engineer state machines and complex animations. " +
                "Successfully managing these deep technical requirements under a tight timeline greatly enhanced " +
                "my low-level programming skills and rapid problem-solving abilities.",
        desc:   "A custom 2D game engine and game built from the ground up using C++ and OpenGL. " +
                "Key gameplay systems include state-driven player and enemy AI (featuring Spider, Zombie, Dragon, and Bird behaviors), " +
                "dynamic projectile mechanics (Magic and Bird bullets), item pickups, and interactive environment elements. " +
                "Engine architecture supports robust underlying modules for keyboard/mouse input handling, " +
                "accurate 2D collision detection, and matrix-based coordinate transformations.",
        tech: ['C++', 'Simple AI', 'FSM', 'Modeling', 'Coded Animation'],
        status: 'completed',
        images: ['cgm_a2.png'],
        year: '2024'
    },
    {
        file: 'computer-graphic-programming.cpp',
        creator: 1,
        title: 'Robot Animation Engine',
        category: 'engine',
        reason: 'An advanced progression from 2D OpenGL to full 3D graphics, requiring precise control over camera perspectives and 3D projection matrices. ' +
                'This project deepened my understanding of core computer graphics concepts, ' +
                'teaching me to utilize matrix stack data structures for complex transformations and render 3D procedural geometries like trapeziums and cylinders. ' +
                'Additionally, I implemented hierarchical modeling to seamlessly animate complex parent-child object relationships.',
        desc:   'A comprehensive 3D computer graphics application built in C++ that renders and animates interactive robotic characters in a real-time environment. ' +
                'The engine architecture strictly adheres to a component-based design pattern, integrating robust scene management and state machines. ' +
                'Core architectural features include a high-performance graphics rendering pipeline and a modular character system for complex animations.',
        tech: ['C++', 'Coded Animation', 'Coded Meshes', 'Hierarchical Modelling', 'Matrix Stack', 'Data Structure'],
        status: 'completed',
        video: 'cgp_a1.mkv',
        images: ['cgp_a1.png'],
        year: '2024'
    },
    {
        file: 'forces-and-motion-programming.cpp',
        creator: 1,
        title: 'Orbit Escape',
        category: 'game',
        reason: 'Developed as a practical exploration of computational physics, focusing on implementing real-time forces and orbital motion mechanics. ' +
                'This project challenged me to translate theoretical physics concepts into functional code, ' +
                'specifically engineering simulated gravitational pull, momentum preservation, and inertia within a custom 2D environment. ' +
                'It significantly strengthened my mathematical foundations in game development and low-level system design.',
        desc:   'A space-themed, physics-based platformer built from scratch in C++ using OpenGL. ' +
                'Inspired by "Gravity Ghost," the game features an astronaut navigating non-linear gravity fields through smooth orbital traversal and momentum-based gliding. ' +
                'Core technical features include dynamic star-collection progression mechanics, an interactive escape vehicle state, ' +
                'and a real-time obstacle avoidance system driven by randomized, continuous asteroid hazards.',
        tech: ['OpenGL', 'C++', 'Physics', 'Collision Detection'],
        status: 'completed',
        video: 'Formop_a1.mp4',
        images: ['formo_a1.png'],
        year: '2024'
    },
    {
        file: 'database.sql',
        creator: 1,
        title: 'Interactive Quiz Platform with Cloud/Local MySQL Database',
        category: 'database',
        reason: 'Developed to master data persistence and relational database integration using a low-level programming language. ' +
                'This solo project challenged me to establish secure network connections between C++ and a remote MySQL server, ' +
                'design optimized relational schemas, and manage transactional queries. It allowed me to bridge the gap between ' +
                'core systems programming and full-stack data management.',
        desc:   'A robust Quiz Management and Leaderboard System engineered in C++ featuring a multi-tiered database interface supporting both local and cloud MySQL deployments. ' +
                'The application features administrative systems for dynamic question bank management alongside an interactive user quiz ecosystem. ' +
                'Under the hood, the modular database architecture executes secure CRUD operations, tracks user metrics for real-time analytics and performance reporting, ' +
                'and maintains synchronized cross-platform data integrity.',
        tech: ['MySQL', 'C++', 'Networking'],
        status: 'completed',
        images: ['database_a2.png'],
        year: '2025'
    },
    {
        file: 'computer-graphic-programming.cpp',
        creator: 1,
        title: '3D Interactive Horror Environment',
        category: 'game',
        reason: 'Developed as a deep dive into custom pipeline programming and atmospheric 3D scene rendering using OpenGL. ' +
                'This solo project challenged me to write and compile custom GLSL shaders from scratch, managing advanced vertex and fragment logic. ' +
                'The primary goal was to master the core mathematical principles behind real-time lighting models, custom texture mapping, and direct text rendering, ' +
                'bridging the gap between pure mathematics and visual atmosphere.',
        desc:   'An immersive 3D interactive horror experience built from the ground up in C++ using a custom OpenGL rendering engine. ' +
                'Players navigate a detailed, atmospheric environment, interacting with dynamic puzzles and event-triggered phenomena to advance through the level. ' +
                'The engine leverages a custom shader pipeline featuring realistic point/spotlight lighting models, coordinate-mapped texture rendering, ' +
                'and a modular entity management system that coordinates real-time 3D collision detection and player progression.',
        tech: ['OpenGL', 'C++', 'Custom Shader', 'Collision Detection', 'Entity Management'],
        status: 'completed',
        video: 'gcp_a2_.mkv',
        images: ['cgp_a2.png', 'cgp_a2_2.png', 'cgp_a2_3.png', 'cgp_a2_4.png', 'cgp_a2_5.png', 'cgp_a2_6.png', 'cgp_a2_7.png'],
        year: '2025'
    },
    {
        file: 'forces-and-motion-programming.cpp',
        creator: 1,
        title: 'Angry Block',
        category: 'engine',
        reason: 'Built to master the engineering behind rigid-body physics simulations and component-based software architecture. ' +
                'This solo project allowed me to dive deep into custom physics programming, specifically focusing on the mathematical calculations ' +
                'required for high-accuracy collision resolution. The objective was to create a modular, scalable engine framework ' +
                'that seamlessly balances real-time graphics rendering with deterministic physics systems.',
        desc:   'A robust 2D Game Engine Framework architected in C++ and powered by OpenGL that integrates high-performance graphics rendering with custom physics simulations. ' +
                'The framework implements a strict Entity-Component System (ECS), decoupling game logic via reusable modules such as Transforms and geometric colliders (Box, Circle, and Polygon). ' +
                'It features a deterministic 2D physics pipeline supporting continuous collision detection and precise manifold impulse resolution, ' +
                'all cleanly orchestrated through dedicated singleton manager subsystems for scenes, entity lifecycles, asset loading, and spatial partitioning.',
        tech: ['OpenGL', 'C++', 'Physics', 'Complex Collision Detection + Resolve', 'Rigidbody 2D'],
        status: 'completed',
        video: 'Formop_a2.mp4',
        images: ['formo_a2.png', 'formo_a2_2.png', 'formo_a2_3.png'],
        year: '2025'
    },
    {
        file: 'computer-graphics-simulation-project.cpp',
        creator: 4,
        title: 'Horror Carnival',
        category: 'game',
        reason: 'A collaborative group project designed to simulate a professional game development workflow within a multi-member team. ' +
                'The project challenged me to design and integrate a shared physics framework that could be seamlessly utilized ' +
                'by other developers. This experience greatly enhanced my skills in cross-module system integration, ' +
                'Git version control workflows, and collaborative software architecture.',
        desc:   'A collaborative 2D/3D horror-themed game project developed by a team of four in C++ using OpenGL, blending custom graphics rendering with interactive physics. ' +
                'Players navigate an atmospheric carnival hub world to unlock specific circus arenas by completing distinct, modular mini-games. ' +
                'My individual contributions focused on engineering the core physics subsystem into the engine framework—specifically handling ' +
                'complex collision detection and impulse response matrices—alongside developing an isolated mini-game stage and scripting ' +
                'event-triggered horror cinematic sequences.',
        tech: ['OpenGL', 'C++', 'Physics Engine', 'Complex Collision Detection + Resolve'],
        status: 'completed',
        video: 'cgsp.mp4',
        images: ['cgsp.png'],
        year: '2025'
    },
    {
        file: 'web-dev.html',
        creator: 1,
        title: 'Ever First Portfolio',
        category: 'web',
        reason: 'Developed as a foundational milestone to master core semantic web technologies and modern layouts. ' +
                'This solo project allowed me to transition from theoretical programming concepts into practical interface engineering, ' +
                'focusing on establishing clean document structures, robust style cascades, and responsive elements. ' +
                'It served as the launching pad for my journey into full-stack and interactive application development.',
        desc:   'A responsive digital portfolio website designed and developed from scratch utilizing semantic HTML5 and custom CSS3 stylesheets. ' +
                'The application features dedicated UI layouts showcasing professional background info, academic milestones, and an organized project index gallery. ' +
                'The layout architecture emphasizes component modularity, fluid media integration, and accessible grid/flexbox structuring to ensure clean cross-device display.',
        tech: ['HTML', 'CSS'],
        status: 'completed',
        images: ['webdev_a1.png'],
        year: '2025'
    },
    {
        file: 'web-dev.html',
        creator: 1,
        title: 'GASI Website',
        category: 'web',
        reason: 'Developed to bridge the gap between static web design and dynamic client-side interactivity using JavaScript. ' +
                'This solo project allowed me to explore interactive state management, programmatic user tracking, ' +
                'and the integration of multi-media elements like custom audio controllers. The core objective was to ' +
                'design an immersive web platform that effectively combines educational content with engaging user actions.',
        desc:   'An interactive, educational web application dedicated to space exploration, astronomy, and planetary technologies. ' +
                'Built using vanilla JavaScript, standard semantic markup, and custom style rules, the platform provides an engaging UX ' +
                'featuring modular client-side mini-games, dynamic knowledge quizzes, and embedded audio features. ' +
                'The architecture focuses on responsive UI flows, asynchronous element tracking, and clean browser performance.',
        tech: ['HTML', 'CSS', 'JS', 'Audio'],
        status: 'completed',
        images: ['webdev_a2.png'],
        year: '2025'
    },
    {
        file: '2d-game-engine-application.unity',
        creator: 1,
        title: 'Race Up',
        category: 'game',
        reason: 'Developed as an initial milestone to master the Unity game engine and object-oriented C# scripting. ' +
                'This project challenged me to understand Unity\'s component-based architecture, game object lifecycles, ' +
                'and the foundational real-time game loop. The objective was to implement seamless user input handling ' +
                'and automated obstacle spawning, establishing a reliable baseline for rapid game prototyping.',
        desc:   'A top-down, 2D infinite driving game engineered in Unity and scripted entirely in C#. ' +
                'Players navigate a vehicle through a vertically scrolling, endless environment, requiring rapid reflexes to evade ' +
                'randomly generated maps and maximize survival scores. The application integrates responsive kinematic ' +
                'movement logic, robust 2D box-collision handling, and a structured UI state manager for smooth menu transitions.',
        tech: ['Unity', 'C#'],
        status: 'completed',
        images: ['2dgea_a1.png'],
        year: '2025'
    },
    {
        file: '2d-game-engine-application.unity',
        creator: 1,
        title: '2D Action Platformer',
        category: 'game',
        reason: 'Developed to master advanced game state management and non-linear system architecture in Unity. ' +
                'This solo project allowed me to transition beyond basic game loops into implementing scalable ' +
                'Finite State Machines (FSM) for both player controllers and enemy behaviors. The goal was to engineer ' +
                'a cohesive gameplay framework that reliably bridges complex input handling with responsive AI feedback.',
        desc:   'A dynamic 2D side-scrolling action platformer engineered in Unity and C# utilizing an architecture driven by Finite State Machines. ' +
                'Players navigate intricate, vertically structured levels using precise physics-based movement and platforming mechanics. ' +
                'The engine features state-driven enemy AI profiles designed to challenge tactical traversal, supported by modular systems ' +
                'for handling interactive weapon components, combat hitboxes, inventory item pickups, and real-time player health state tracking.',
        tech: ['Unity', 'C#', 'AI', 'State Machine'],
        status: 'completed',
        images: ['2dgea_a2.png'],
        year: '2025'
    },
    {
        file: 'gameplay-programming.cpp',
        creator: 1,
        title: '2D Action Game',
        category: 'game',
        reason: 'Developed as an advanced exploration of architectural design patterns and unified systems integration in modern C++. ' +
                'This solo project challenged me to manage the complex data ownership and execution scheduling required for a real-time engine loop. ' +
                'The primary goal was to master the application of Singleton patterns and centralized scene orchestration, ' +
                'ensuring that independent components like AI state machines, graphics pipelines, and physics updates interact seamlessly without tightly coupling code.',
        desc:   'A robust 2D action game engine architected in C++14 and powered by OpenGL, featuring custom graphics rendering and decoupled gameplay subsystems. ' +
                'The framework integrates a Finite State Machine (FSM) driving enemy AI profiles (Idle, Chase, Attack, and Stun states), alongside modular logic for player-controlled combat, ' +
                'projectile mechanics, inventory tracking, and custom physics simulation. Under the hood, the engine orchestrates a 2D tilemap rendering pipeline, ' +
                'centralized entity lifecycles, and a custom UI/HUD layout layer—all managed via memory-efficient Singleton patterns and a master Scene Controller ' +
                'that decouples user input handling, layout drawing, and step-based game loop execution.',
        tech: ['OpenGL', 'C++', 'AI', 'State Machine'],
        status: 'completed',
        images: ['gplp.png'],
        year: '2025'
    },
    {
        file: 'mobile-programming.andriod',
        creator: 2,
        title: 'Megero',
        category: 'game',
        reason: 'Developed to gain hands-on expertise in native mobile app engineering and collaborative software workflows. ' +
                'This two-member team project challenged me to design scalable, performance-driven mobile architectures ' +
                'within Android Studio. The primary goal was to bridge high-performance frontend visual assets ' +
                'with fluid runtime application states while maintaining an efficient thread execution profile.',
        desc:   'A collaborative mobile game engineered natively within Android Studio by a two-member team. ' +
                'My individual technical contributions focused on programming the core gameplay mechanics, ' +
                'managing application state lifecycles, and tracking real-time user session logic utilizing Java. ' +
                'Additionally, I designed and structured the scalable front-facing interface and navigation components ' +
                'using declarative XML layouts to ensure complete responsive consistency across varying mobile screen viewports.',
        tech: ['Android Studio', 'Java', 'XML'],
        status: 'completed',
        video: 'mobile.mp4',
        images: ['mobile.jpg', 'mobile_2.jpg', 'mobile_3.jpg', 'mobile_4.jpg', 'mobile_5.jpg', 'mobile_6.jpg'],
        year: '2025'
    },
    {
        file: 'shader-optimisation.unity',
        creator: 1,
        title: '3D Custom Shader Scene',
        category: 'engine',
        reason: 'Developed as an intensive exploration of low-level graphics programming, technical artistry, and custom rendering pipelines within Unity. ' +
                'The primary motivation was to step beyond default material abstractions and gain direct control over GPU graphics pipelines. ' +
                'This solo project challenged me to write optimization-focused shader code from scratch, mastering vector mathematics, ' +
                'vertex manipulations, and pixel/fragment math to craft an atmospheric, real-time simulated environment.',
        desc:   'An advanced technical graphics showcase built in Unity featuring custom programmable rendering pipelines authored in HLSL and ShaderLab. ' +
                'The engine environment leverages a custom material suite supporting multi-light source interactions, realistic spotlight/point shadow casting matrices, ' +
                'and scripted reflection probes for accurate real-time mirror surfaces. Advanced vertex and fragment shaders drive fluid vertex displacement mechanics, ' +
                'depth-based water refraction systems, and dynamic RGBA channel-mapped splatting texturing for high-fidelity terrain blends.',
        tech: ['Unity', 'Shaderlab', 'C#', 'HLSL'],
        status: 'completed',
        video: 'shader_a1.mkv',
        images: ['shader_a1.png'],
        year: '2025'
    },
    {
        file: 'shader-optimisation.unity',
        creator: 1,
        title: 'Post Processing 3D Action Game',
        category: 'engine',
        reason: 'Developed to deepen my expertise in screen-space rendering pipelines, technical artistry, and non-photorealistic rendering (NPR). ' +
                'The primary motivation was to step beyond default photorealistic aesthetics and engineer a distinct, highly stylized visual identity ' +
                'for 3D action games. This solo project challenged me to manipulate screen-space color and depth buffers, combine ' +
                'node-based workflows with written HLSL code, and handle complex real-time fragment math without degrading core execution performance.',
        desc:   'A feature-rich 3D action game environment built in Unity that showcases a custom stylized rendering pipeline developed using Shader Graph and native HLSL. ' +
                'The engine architecture leverages advanced post-processing stacks to implement a highly expressive, non-photorealistic aesthetic. ' +
                'Core rendering features include real-time cel-shading mechanics, an edge-detection screen outline effect, a custom sketch shadow buffer, and continuous action lines. ' +
                'Furthermore, the game utilizes dynamic runtime combat visual effects, integrating precise slash FX geometry tracking, synchronized screen-impact frames, ' +
                'and speed-dependent radial blur rendering to maximize player feedback during high-velocity action states.',
        tech: ['Unity', 'Shaderlab', 'C#', 'HLSL', 'Post-processing', 'Shader Graph'],
        status: 'completed',
        video: 'shader_a2.mkv',
        images: ['shader_a2.png'],
        year: '2025'
    },
    {
        file: 'multiplayer-game-programming.unity',
        creator: 1,
        title: 'Around Us',
        category: 'game',
        reason: 'Developed as a foundational milestone to master multiplayer systems engineering and client-server networking models. ' +
                'This solo project challenged me to transition from single-player game loops into managing asynchronous network environments. ' +
                'The primary objective was to understand netcode architectures, implement secure authority models, ' +
                'and optimize data serialization routines to achieve a synchronized runtime experience across independent game clients.',
        desc:   'A 3D multiplayer social deduction game engineered in Unity using C# and powered by the Unity Netcode for GameObjects framework. ' +
                'Inspired by the core mechanics of "Among Us," the application translates traditional 2D gameplay loops into an immersive 3D environment. ' +
                'The underlying network architecture features authoritative client-server structures, real-time player transform and animation state replication, ' +
                'and a modular RPC (Remote Procedure Call) event pipeline handling interactive task synchronization, player voting phases, and match-state transitions.',
        tech: ['Unity', 'Netcode', 'C#', 'Multiplayer', 'Networking'],
        status: 'completed',
        video: 'mgp.mkv',
        images: ['mgp.png'],
        year: '2025'
    },
    {
        file: 'ar-xr-development.unity',
        creator: 1,
        title: 'AR Science Explorer',
        category: 'xr',
        reason: 'Developed to explore the intersections of spatial computing, computer vision, and immersive educational technology. ' +
                'This solo project challenged me to integrate advanced AR SDKs within a mobile framework, mastering key spatial concepts ' +
                'such as surface plane detection, stable target tracking, and real-time physical-to-digital spatial mapping. ' +
                'The goal was to engineer a high-performance interactive pipeline that successfully bridges abstract academic data with real-world environments.',
        desc:   'A feature-rich, native Android Augmented Reality (AR) application built in Unity using C# and powered by ARCore and Vuforia engine integrations. ' +
                'Engineered as an immersive educational tool, the software leverages advanced marker-based image target tracking and markerless surface detection ' +
                'to overlay high-fidelity, interactive 3D scientific models directly onto physical environments. The architecture incorporates ' +
                'responsive touchscreen gesture manipulation matrices, dynamic real-time asset rendering, and a modular client-side state machine ' +
                'that orchestrates interactive quiz evaluation nodes and local student metrics tracking.',
        tech: ['Unity', 'ARCore', 'Vuforia', 'C#', 'Android'],
        status: 'completed',
        images: ['ar.jpg'],
        year: '2026'
    },
    {
        file: 'roguevania.unity',
        creator: 1,
        title: 'Dark Forest Roguevania',
        category: 'game',
        reason: 'Developed as a deep dive into combining progression-driven exploration with randomized roguelike replayability loops. ' +
                'The main technical challenge was designing an architecture capable of dynamically handling diverse weapon profiles ' +
                'and scaling difficulty curves. This project allowed me to strengthen my skills in state tracking, custom combat math, ' +
                'and optimizing 2D rendering pipelines to deliver highly responsive, physics-based character controls.',
        desc:   'A polished 2D action platformer engineered in Unity using C# that blends classic Metroidvania exploration with dynamic roguelike mechanics. ' +
                'Set against an atmospheric, hand-crafted pixel art environment, the application features a modular inventory and combat subsystem ' +
                'supporting five distinct weapon archetypes with unique hitboxes and recovery data. The engine incorporates a multi-layered parallax scrolling pipeline ' +
                'for visual depth, efficient grid-based tilemap performance optimizations, and a robust, state-driven boss encounter system featuring complex attack phases.',
        tech: ['Unity', 'C#', 'Pixel Art', 'Tilemaps'],
        status: 'in-progress',
        images: ['iwp.png'],
        year: '2026'
    },
    {
        file: 'portfolio.html',
        creator: 1,
        title: 'Developer Portfolio',
        category: 'web',
        reason: 'Engineered as a lightweight, highly optimized digital hub designed to showcase my technical capabilities framework-free. ' +
                'This project served as an intensive exploration of core browser mechanics, advanced DOM manipulation, ' +
                'and event-driven programming using vanilla JavaScript. The core goal was to eliminate third-party package overhead, ' +
                'achieve near-instantaneous load times, and maintain absolute control over the execution layout cascade.',
        desc:   'A responsive, high-performance web portfolio platform engineered from the ground up utilizing semantic HTML5, custom CSS3, and vanilla JavaScript. ' +
                'The application features a unique retro-futuristic terminal-themed user interface, an interactive client-side education timeline module, ' +
                'and a modular project index gallery that handles dynamic asynchronous media popups via native web elements. ' +
                'The underlying architecture leverages optimized programmatic event delegation, fluid flexbox/grid viewports, ' +
                'and minified structural design to guarantee a flawless, high-speed UX across all desktop and mobile devices.',
        tech: ['HTML', 'CSS', 'JavaScript'],
        status: 'in-progress',
        images: ['portfolio.png'],
        year: '2026'
    }
];

const ACHIEVEMENTS_DATA = {
    certificates: [
        {
            title: 'Student Councilor',
            issuer: 'Yuan Ching Secondary School',
            year: '2020',
            tags: ['Leadership', 'Discipline'],
            desc: 'My leadership was recognised by my teachers and friends. They norminated me as student leader. This is where my leadership journey begun',
            src : './images/cert/sec2_cou.jpg'
        },
        {
            title: 'Best in Geography',
            issuer: 'Yuan Ching Secondary School',
            year: '2020',
            tags: ['Geography', 'Hard-working', 'Focus'],
            desc: 'I put my hard-work, dedication and perseverance to pursue in my study. It finally paid off when I tried my very best in my beloved subject.',
            src : './images/cert/geo_cert.jpg'
        },
        {
            title: 'Cyber Security Completion',
            issuer: 'Yuan Ching Secondary School',
            year: '2021',
            tags: ['Cyber Security', 'Participant', 'Outside Classroom'],
            desc: 'Every since I love exploring computer science, I always seek for opportunities to explore. ' +
                  'My school offered this chance for me to learn cyber security. It was a memorable experience.',
            src : './images/cert/cyber_cert.jpg'
        },
        {
            title: 'Student Senior Councilor',
            issuer: 'Yuan Ching Secondary School',
            year: '2021',
            tags: ['Leadership', 'Discripline', 'Senior', 'Promotion'],
            desc: 'Leadership does not stop at Secondary 2, my efforts got recognised by my teachers. They promoted me as senior councilor. This showed that my leadersip had improved over the year. ' +
                  'Hence, the responsibility was even more demanding.',
            src : './images/cert/sec3_cou.jpg'
        },
        {
            title: 'Student Senior Councilor ',
            issuer: 'Yuan Ching Secondary School',
            year: '2022',
            tags: ['Leadership', 'Discipline', 'Contribution', 'Consistence'],
            desc: 'Even though the weight of Senior Councillor title is heavy, nothing can stop me from striking perfection. I did show to my teachers and friends the consistency of my leadersip.',
            src : './images/cert/sec4_cou.jpg'
        },
        {
            title: 'Chief Librarian in Concert Band',
            issuer: 'Yuan Ching Secondary School',
            year: '2022',
            tags: ['Leadership', 'Contribution', 'Responsibility', 'CCA'],
            desc: 'I did show my leadership in my CCA too. I was appointed as Chief Librarian, taking care of distributing score to members and keep of the music score.',
            src : './images/cert/cca_lib_cert.jpg'
        },
        {
            title: 'CCA Contributor',
            issuer: 'Yuan Ching Secondary School',
            year: '2023',
            tags: ['Contribution', 'Participant'],
            desc: 'My efforts was recognised after 5 years of service in CCA as a member. I\'m so gladful that I was a member of Concert Band because it gave me as so much fun and lesson learn.',
            src : './images/cert/cca_mem_cert.jpg'
        },
        {
            title: 'Maths Challenge',
            issuer: 'Yuan Ching Secondary School',
            year: '2023',
            tags: ['Mathematic', 'Participant', 'Representative'],
            desc: 'Math is one of my strongest subjects. My teachers saw my potential and they recommended me to participate in Maths Challenge. Even though it was difficult, I did not give up and try my best to complete the challenge',
            src : './images/cert/math_challenge.jpg'
        },
        {
            title: 'Director List Year 1 Sem 1',
            issuer: 'Nanyang Polytechnic',
            year: '2024',
            tags: ['Strike For Perfection', 'Focus', 'Study Hard'],
            desc: 'Game development is my dream course. I will take any opportunity to enhance my skills and knowledge. I put so much efforts to learn how to code. It was not easy because it was my ever first full time coding.',
            src : './images/cert/dl_y1_sem1.jpg'
        },
        {
            title: 'Director List Year 1 Sem 2',
            issuer: 'Nanyang Polytechnic',
            year: '2024',
            tags: ['Strike For Perfection', 'Focus', 'Consistence'],
            desc: 'There were so many modules that I did not interested much. However, I did not give up completely because I belive that my GPA will be affected greatly. Therefore, I spent most of my time to catch up the concepts.',
            src : './images/cert/dl_y1_sem2_cert.jpg'
        },
        {
            title: 'Director List Year 2 Sem 1',
            issuer: 'Nanyang Polytechnic',
            year: '2025',
            tags: ['Strike For Perfection', 'Focus', 'Perseverance'],
            desc: 'When came to year 2. This was when heavy modules like AI Programming, Audio Programming. I was struggle to learn as it was very confusing. ' +
                  'Hence, I made my efforts to actively ask questions in lectures so that I can clarify all my confusion.',
            src : './images/cert/dl_y2_sem1_cert.jpg'
        },
        {
            title: 'GGJ26 Participation',
            issuer: 'Singapore GGJ',
            year: '2026',
            tags: ['Game Jam', 'Unity', 'Teamwork'],
            desc: 'Working in a team of three to deliver a game it was not easy. There were requried a lot of conversations, efforts and time. ' +
                  'I was one of the programmers to code the gameplay. The process was short but it gave me so much experience as I needed to balance between school assignment and this external project.' +
                  'Therefore, it required time management and teamwork to deliver the game before deadline',
            src : './images/cert/game_jam.jpg'
        }
    ]
};
