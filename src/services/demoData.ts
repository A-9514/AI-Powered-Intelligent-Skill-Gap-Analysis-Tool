import { AnalysisResult, Roadmap, IndustryInsight, TargetRole, InterviewQuestion } from "../types";

export const getDemoData = (role: TargetRole): {
  analysis: AnalysisResult & { sampleResume?: string };
  roadmap: Roadmap;
  insights: IndustryInsight;
  interviewPrep: InterviewQuestion[];
} => {
  // Default values
  const defaultSkills = [
    { name: "JavaScript", level: 85 },
    { name: "Problem Solving", level: 80 },
  ];

  const defaultMissing = ["Advanced Architectures", "Specialized Tools", "Enterprise Security"];
  
  // Specific role configs with domain-accurate data
  const roleConfig: Record<string, any> = {
    "Full Stack Developer": {
      profileImage: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Built scalable web applications for 6+ years using React and Node.js.\n• Led migration of legacy monolith to microservices architecture.\n• Improved page load times by 40% utilizing Next.js optimizations.\n• Implemented robust CI/CD pipelines with GitHub Actions and Docker.\n• Optimized PostgreSQL queries and implemented Redis caching strategies.",
      scores: { match: 88, ats: 92, tech: 98, dev: 85, key: 90 },
      skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "Docker"],
      missingSkills: ["WebAssembly", "Rust for Node", "Advanced GraphQL Architecture"],
      certs: ["AWS Solutions Architect", "Meta Full Stack Prof.", "Postgres Certified Associate", "Docker Certified Associate"],
      salary: "$125,000",
      demand: 92,
      roadmap: [
        { title: "Scalable Architecture", duration: "4 Weeks", certs: ["AWS Developer Associate"], techs: ["Redis", "Kafka", "K8s"] },
        { title: "Advanced Frontend Depth", duration: "3 Weeks", certs: ["Meta Frontend Prof."], techs: ["Next.js", "Zustand", "SWR"] }
      ],
      questions: [
        { question: "Implement an LRU Cache with O(1) time complexity for both get and put operations.", type: "Technical", suggestedPoints: ["Use a Doubly Linked List + HashMap", "Explain why priority queues aren't ideal here"], platform: "LeetCode", difficulty: "Hard", link: "https://leetcode.com/problems/lru-cache/" },
        { question: "Design a Rate Limiter to handle 10k requests per second across distributed nodes.", type: "Technical", suggestedPoints: ["Token Bucket Algorithm", "Redis for state management", "Race condition handling"], platform: "System Design", difficulty: "Medium", link: "https://systemdesign.in/rate-limiter" },
        { question: "Explain the reconciliation algorithm and fiber architecture in React 18.", type: "Technical", suggestedPoints: ["Concurrent rendering", "Virtual DOM vs Browser DOM", "Diffing heuristics"], platform: "Tech Prep", difficulty: "Medium", link: "https://react.dev/learn/preserving-and-resetting-state" },
        { question: "Tell me about a time you had to deal with a severe production outage.", type: "Behavioral", suggestedPoints: ["Stayed calm and followed protocol", "Root cause analysis", "Post-mortem communication"], platform: "Behavioral", difficulty: "Medium", link: "https://www.interviewcake.com/behavioral-interview-questions" }
      ]
    },
    "Backend Developer": {
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Architected high-throughput APIs using Go and Kafka.\n• Designed real-time event processing system for 1M+ daily messages.\n• Reduced database latency by 30% through MongoDB query optimization.\n• Orchestrated gRPC services within production Kubernetes environments.\n• Improved system reliability with advanced circuit breaking patterns.",
      scores: { match: 92, ats: 85, tech: 92, dev: 80, key: 85 },
      skills: ["Go", "Kafka", "MongoDB", "gRPC", "Kubernetes"],
      missingSkills: ["Distributed Consensus (Raft)", "eBPF Monitoring", "Rust Systems Programming"],
      certs: ["CKAD", "Google Professional Cloud Dev", "Confluent Certified Kafka Dev"],
      salary: "$135,000",
      demand: 95,
      roadmap: [
        { title: "Event Driven Systems", duration: "5 Weeks", certs: ["Kafka Pro"], techs: ["Kafka", "RabbitMQ", "Event Sourcing"] },
        { title: "Distributed DBs", duration: "4 Weeks", certs: ["MongoDB Professional"], techs: ["Cassandra", "DynamoDB", "CockroachDB"] }
      ],
      questions: [
        { question: "Design the Twitter News Feed system with high read/write throughput.", type: "Technical", suggestedPoints: ["Fan-out strategy (Push vs Pull)", "Snowflake ID generation", "Message Queuing"], platform: "System Design", difficulty: "Hard", link: "https://bytebytego.com/courses/system-design-interview/design-a-news-feed-system" },
        { question: "Determine if a linked list has a cycle using O(1) extra space.", type: "Technical", suggestedPoints: ["Floyd's Cycle-Finding Algorithm (Tortoise and Hare)", "Edge case: 1 or 2 nodes"], platform: "LeetCode", difficulty: "Easy", link: "https://leetcode.com/problems/linked-list-cycle/" },
        { question: "How would you implement a distributed locking mechanism?", type: "Technical", suggestedPoints: ["Redlock algorithm with Redis", "Zookeeper based locks", "Handling lease expirations"], platform: "Advanced Systems", difficulty: "Hard", link: "https://redis.io/docs/manual/patterns/distributed-locks/" }
      ]
    },
    "Frontend Developer": {
      profileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Developed intuitive user interfaces using Vue.js and Tailwind CSS.\n• Built complex data visualization dashboards with Vite and Pinia.\n• Optimized Core Web Vitals resulting in 25% better performance.\n• Led development of a scalable design system for enterprise apps.\n• Expert in component-driven development and storybook integration.",
      scores: { match: 85, ats: 88, tech: 94, dev: 82, key: 88 },
      skills: ["Vue", "Tailwind", "Vite", "Pinia", "JavaScript"],
      missingSkills: ["Three.js / WebGL", "Accessibility Auditing (WCAG)", "Advanced Animation (Framer Motion)"],
      certs: ["Google UX Certificate", "Frontend Masters Advanced React", "AWS Cloud Practitioner"],
      salary: "$118,000",
      demand: 85,
      roadmap: [
        { title: "Micro-Frontends", duration: "4 Weeks", certs: ["System Design Pro"], techs: ["Module Federation", "Single-SPA", "Web Components"] },
        { title: "Performance Engineering", duration: "3 Weeks", certs: ["Google Core Web Vitals"], techs: ["Compression", "Code Splitting", "Priority Loading"] }
      ],
      questions: [
        { question: "Find the longest substring without repeating characters in a given string.", type: "Technical", suggestedPoints: ["Sliding Window approach", "Hash map for character indices", "Time: O(N)"], platform: "LeetCode", difficulty: "Medium", link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
        { question: "How would you optimize the 'First Contentful Paint' (FCP) of a data-heavy dashboard?", type: "Technical", suggestedPoints: ["Critical CSS inline", "Deferred non-critical JS", "Brotli compression"], platform: "Performance Tools", difficulty: "Medium", link: "https://web.dev/articles/fcp" },
        { question: "Explain the difference between Shadow DOM and the Virtual DOM.", type: "Technical", suggestedPoints: ["Encapsulation vs Performance", "Scoped styles", "Component-level abstraction"], platform: "Modern Web", difficulty: "Easy", link: "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM" }
      ]
    },
    "Product Manager": {
      profileImage: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Successfully launched 3 consumer-facing products with 1M+ users.\n• Increased DAU by 25% through data-driven feature prioritization.\n• Managed cross-functional squads using Agile and Scrum methodologies.\n• Conducted deep-dive user research and SQL-based behavior analysis.\n• Developed and executed long-term product vision and strategies.",
      scores: { match: 81, ats: 80, tech: 70, dev: 90, key: 85 },
      skills: ["Product Strategy", "User Research", "Agile", "SQL", "Mixpanel"],
      missingSkills: ["Behavioral Economics", "Advanced PLG Strategies", "Market Opportunity Sizing (TAM/SAM)"],
      certs: ["Certified Scrum Product Owner", "Pragmatic Institute Certified", "Inbound Marketing"],
      salary: "$145,000",
      demand: 78,
      roadmap: [
        { title: "Metrics & Growth", duration: "4 Weeks", certs: ["Reforge Growth Series"], techs: ["Amplitude", "Segment", "A/B Testing"] },
        { title: "Technical Product Management", duration: "5 Weeks", certs: ["AWS Certified Cloud Practitioner"], techs: ["APIs", "DB Schema Basics", "Cloud Infra Concepts"] }
      ],
      questions: [
        { question: "A metric for your product (e.g., DAU) suddenly drops by 15%. How do you investigate?", type: "Case", suggestedPoints: ["Segment by platform/region", "Check technical alerts", "Check external Factors (holiday, update)"], platform: "Product Case Study", difficulty: "Medium", link: "https://www.productalliance.com/dashboard" },
        { question: "How would you prioritize a massive feature backlog with conflicting stakeholder demands?", type: "Strategy", suggestedPoints: ["RICE scoring", "Kano Model", "Strategic alignment check"], platform: "Strategic Mgmt", difficulty: "Hard", link: "https://www.productplan.com/glossary/rice-scoring-model/" },
        { question: "Describe how you've turned a major product failure into a learning or success.", type: "Behavioral", suggestedPoints: ["Ownership without blame", "Data-driven pivot", "Communication strategy"], platform: "Behavioral", difficulty: "Medium", link: "https://www.themuse.com/advice/behavioral-interview-questions-answers-examples" }
      ]
    },
    "Data Scientist": {
      profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Developed predictive maintenance models saving $2M annually.\n• Expert in Python, Pandas, and Scikit-Learn for complex analysis.\n• Deployed ML models into production using MLflow and Kubeflow.\n• Processed large-scale datasets with SQL and Spark integration.\n• Applied advanced statistical methods for business trend forecasting.",
      scores: { match: 94, ats: 84, tech: 90, dev: 78, key: 82 },
      skills: ["Python", "Pandas", "Scikit-Learn", "SQL", "Statistics"],
      missingSkills: ["Reinforcement Learning", "Generative AI Fine-tuning", "Advanced Bayesian Inference"],
      certs: ["Google Professional Data Engineer", "Databricks ML Associate", "IBM Data Science Professional", "SAS Statistical Business Analyst"],
      salary: "$138,000",
      demand: 88,
      roadmap: [
        { title: "Enterprise Big Data", duration: "5 Weeks", certs: ["Databricks Associate"], techs: ["Spark", "Airflow", "Hadoop"] },
        { title: "Production ML", duration: "4 Weeks", certs: ["Google ML Engineer"], techs: ["MLflow", "Kubeflow", "DVC"] }
      ],
      questions: [
        { question: "Explain the difference between L1 and L2 regularization.", type: "Technical", suggestedPoints: ["Sparsity vs weight decay", "Impact on overfitting"], platform: "Brilliant", difficulty: "Medium", link: "https://brilliant.org/wiki/regularization/" },
        { question: "How do you handle imbalanced datasets?", type: "Technical", suggestedPoints: ["SMOTE", "Precision-Recall tradeoff"], platform: "Glassdoor", difficulty: "Medium", link: "https://www.kdnuggets.com/2020/01/5-most-useful-techniques-handle-imbalanced-datasets.html" }
      ]
    },
    "Tech Lead": {
      profileImage: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Led engineering teams of 15+ members for over a decade.\n• Architected global multi-region cloud deployments on AWS/GCP.\n• Mentored senior engineers and drove engineering excellence.\n• Passionate advocate for clean code, TDD, and security standards.\n• Reduced infrastructure costs by 35% through architectural audits.",
      scores: { match: 89, ats: 94, tech: 95, dev: 98, key: 92 },
      skills: ["Architecture", "Mentorship", "System Design", "Cloud Native", "Security"],
      missingSkills: ["Executive Communication", "Budgetary Forecasting", "Legal & Compliance (GDPR/SOC2)"],
      certs: ["AWS Solutions Architect Professional", "GCP Professional Architect"],
      salary: "$165,000",
      demand: 88,
      roadmap: [
        { title: "Executive Leadership", duration: "6 Weeks", certs: ["EM Leadership"], techs: ["Strategy", "Stakeholder Mgmt"] },
        { title: "Advanced Architectures", duration: "4 Weeks", certs: ["Master Architect"], techs: ["Domain Driven Design", "Saga Pattern"] }
      ],
      questions: [
        { question: "How do you handle a senior engineer who consistently disagrees with architectural decisions?", type: "Behavioral", suggestedPoints: ["Listen to their concerns", "Data-driven decision making", "Alignment on team goals"], platform: "Leadership", difficulty: "Hard" },
        { question: "Design a globally distributed payment system like Stripe.", type: "Technical", suggestedPoints: ["Idempotency keys", "ACID compliance", "Consistency models"], platform: "System Design", difficulty: "Hard" }
      ]
    },
    "Engineering Manager": {
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: "• Scaled engineering org from 5 to 50 people during rapid growth.\n• Implemented OKR frameworks and DORA metrics for productivity.\n• Focused on career pathing and retention for top engineering talent.\n• Managed departmental budgets and strategic technical hiring.\n• Built a high-performance culture based on radical candor.",
      scores: { match: 83, ats: 90, tech: 85, dev: 95, key: 90 },
      skills: ["People Mgmt", "Agile", "Recruiting", "Strategy", "Budgeting"],
      missingSkills: ["Succession Planning", "Cross-departmental Strategy", "IPO Readiness Architecture"],
      certs: ["Certified Scrum Professional", "MBA Essentials"],
      salary: "$175,000",
      demand: 82,
      roadmap: [
        { title: "Organizational Design", duration: "5 Weeks", certs: ["Management Excellence"], techs: ["Scaling", "Culture Building"] },
        { title: "Financial Operations", duration: "3 Weeks", certs: ["FinOps Practitioner"], techs: ["Cloud Consumption", "Budget Forecasting"] }
      ],
      questions: [
        { question: "How do you measure the success of your engineering team?", type: "Management", suggestedPoints: ["DORA metrics", "Team health surveys", "Product delivery velocity"], platform: "Leadership", difficulty: "Medium" },
        { question: "Tell me about a time you had to deliver difficult feedback to a high performer.", type: "Behavioral", suggestedPoints: ["Radical candor", "Specific examples", "Actionable growth plan"], platform: "Behavioral", difficulty: "Hard" }
      ]
    }
  };

  const activeConfig = roleConfig[role] || {
    profileImage: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200&h=200",
    sampleResume: `• Established expertise in industry-standard tools and methodologies.\n• Proven ability to deliver high-impact results in dynamic environments.\n• Skilled in collaborating with cross-functional teams to drive success.\n• Committed to continuous learning and staying updated with latest trends.\n• Professional experience in driving results through ${role} expertise.`,
    scores: { match: 78, ats: 68, tech: 75, dev: 65, key: 70 },
    skills: ["Core Industry Skill", "Domain Basics", "Tooling Proficiency"],
    certs: ["Industry Standard Foundation", "Domain Specialist Certificate", "Advanced Tooling Professional"],
    salary: "$95,000",
    demand: 65,
    roadmap: [
      { title: "Skill Up: Level 1", duration: "3 Weeks", certs: ["Industry Foundation"], techs: ["Git", "Core Language"] },
      { title: "Skill Up: Level 2", duration: "5 Weeks", certs: ["Domain Professional"], techs: ["Frameworks", "Unit Testing"] }
    ],
    questions: [
      { question: "Walk me through your most complex project.", type: "HR", suggestedPoints: ["STAR method", "Technical contribution"], platform: "Behavioral", difficulty: "Medium" },
      { question: "How do you handle technical debt?", type: "Role-Specific", suggestedPoints: ["Prioritization", "Communication with stakeholders"], platform: "Management", difficulty: "Easy" }
    ]
  };

  return {
    analysis: {
      profileImage: activeConfig.profileImage || "https://images.unsplash.com/photo-1521119956491-17f27ef2d220?auto=format&fit=crop&q=80&w=200&h=200",
      sampleResume: activeConfig.sampleResume,
      matchScore: activeConfig.scores.match,
      confidenceScore: 94,
      atsScore: activeConfig.scores.ats,
      technicalScore: activeConfig.scores.tech,
      projectScore: activeConfig.scores.dev,
      keywordScore: activeConfig.scores.key,
      detectedSkills: [
        ...activeConfig.skills.map((s: string, i: number) => ({ name: s, level: 95 - (i * 10), category: "Technical" as const })),
        ...["Strategic Planning", "Leadership", "Communication"].map((s, i) => ({ name: s, level: 85 - (i * 5), category: "Soft" as const })),
        ...["Git", "VS Code", "GitHub Actions"].map((s, i) => ({ name: s, level: 90 - (i * 8), category: "Tool" as const }))
      ],
      softSkills: ["Analytical Thinking", "Strategic Planning", "Project Management"],
      missingSkills: activeConfig.missingSkills || defaultMissing,
      detailedGaps: (activeConfig.missingSkills || defaultMissing).map((s: string) => ({
        skill: s,
        gapType: "Technical Depth",
        impact: "High",
        description: `Your profile lacks specific evidence of ${s} implementation in enterprise contexts.`
      })),
      strengths: ["Strong technical core", "Diverse project history"],
      improvementSuggestions: ["Earn domain-specific certifications", "Build high-scale system projects"],
      careerForecast: ["Specialist", role, `Senior ${role}`, "Director of Engineering"],
      industryBenchmark: "Top 10% in this specialized field",
      weaknesses: ["Niche skill gaps identified", "Limited visibility in open source"],
      recruiterImpression: "High-potential candidate with strong foundational alignment.",
      topCertifications: activeConfig.certs
    },
    roadmap: {
      phases: activeConfig.roadmap.map((r: any) => ({
        ...r,
        projects: [`Build a ${r.title} platform`, `Implement ${r.techs[0]} in a production-like environment`],
        certifications: r.certs,
        technologies: r.techs,
        preparation: ["Review core documentation", "Setup local development environment", "Complete prerequisite basic tutorials"],
        challenges: ["Complex integration patterns", "Environment configuration issues", "Steep learning curve for advanced features"],
        courses: [
          { title: `${r.title} Masterclass`, provider: "Coursera", link: "#" },
          { title: `Advanced ${r.techs[0]} Deep Dive`, provider: "Udemy", link: "#" }
        ]
      }))
    },
    insights: {
      trendingTech: activeConfig.roadmap[0].techs,
      emergingSkills: activeConfig.missingSkills ? [...activeConfig.missingSkills].reverse() : ["AI-Assisted Development", "Cloud Native Computing", "Security-First Architecture"],
      marketDemand: "Strong",
      futureTrends: ["Remote Collaboration Excellence", "Ethical AI Implementation", "Automated DevOps Pipelines"],
      salaryRange: `${activeConfig.salary} - $${(parseInt(activeConfig.salary.replace("$", "").replace(",", "")) * 1.5).toLocaleString()}`,
      averageSalary: activeConfig.salary,
      demandLevel: activeConfig.demand > 80 ? "Critical" : "High",
      demandIndex: activeConfig.demand,
      hiringCompanies: ["Google", "Stripe", "OpenAI", "Airbnb"]
    },
    interviewPrep: activeConfig.questions
  };
};
