// List of all communication practice categories and scenarios

export const SCENARIO_CATEGORIES = [
  "All",
  "Professional",
  "Personal and Social",
  "Content Creation",
];

export const SCENARIOS = [
  // Professional
  {
    id: "job-interview",
    title: "Job Interview",
    category: "Professional",
    difficulty: "Intermediate",
    estimatedDurationMinutes: 3,
    description:
      "Standard behavioral and competency-based interview questions designed to test structured responses.",
    communicationObjectives: [
      "Use the STAR method (Situation, Task, Action, Result)",
      "Maintain a steady pace (125-150 WPM)",
      "Limit filler words like 'um' and 'like'",
    ],
    suggestedPrompt:
      "Tell me about a challenging project you managed and how you navigated unexpected hurdles to deliver results.",
    iconName: "Briefcase",
  },
  {
    id: "technical-interview",
    title: "Technical Interview",
    category: "Professional",
    difficulty: "Advanced",
    estimatedDurationMinutes: 4,
    description:
      "Practice explaining complex system architecture, technical trade-offs, and algorithmic choices clearly.",
    communicationObjectives: [
      "Break complex concepts into intuitive analogies",
      "Avoid repetitive technical jargon without explanation",
      "Structure your response logically from high-level to details",
    ],
    suggestedPrompt:
      "How would you design a distributed rate limiter that handles millions of requests per second? Explain your trade-offs.",
    iconName: "Code",
  },
  {
    id: "hr-interview",
    title: "HR Interview",
    category: "Professional",
    difficulty: "Beginner",
    estimatedDurationMinutes: 2,
    description:
      "Cultural alignment, career motivation, and interpersonal dynamics questions.",
    communicationObjectives: [
      "Convey authentic motivation and enthusiasm",
      "Keep posture open and upright",
      "Maintain steady eye contact with the camera",
    ],
    suggestedPrompt:
      "Why are you interested in joining our company, and what values resonate most with your working style?",
    iconName: "Users",
  },
  {
    id: "business-presentation",
    title: "Business Presentation",
    category: "Professional",
    difficulty: "Intermediate",
    estimatedDurationMinutes: 3,
    description:
      "Pitching an initiative, strategy, or quarterly review to leadership and cross-functional partners.",
    communicationObjectives: [
      "Hook the audience with a crisp executive summary",
      "Use purposeful hand gestures to emphasize milestones",
      "Incorporate intentional 2-second transition pauses",
    ],
    suggestedPrompt:
      "Deliver a 3-minute executive briefing proposing a new automated workflow to improve customer retention.",
    iconName: "Presentation",
  },
  {
    id: "team-meeting",
    title: "Team Meeting",
    category: "Professional",
    difficulty: "Beginner",
    estimatedDurationMinutes: 2,
    description:
      "Leading a daily standup, sprint retrospective, or project sync succinctly and collaboratively.",
    communicationObjectives: [
      "Keep updates concise and outcome-focused",
      "Clearly signal blockers and next steps",
      "Invite input with an inclusive tone",
    ],
    suggestedPrompt:
      "Provide a quick sync on your sprint progress, highlight one blocker, and suggest how the team can resolve it.",
    iconName: "Calendar",
  },
  {
    id: "group-discussion",
    title: "Group Discussion",
    category: "Professional",
    difficulty: "Advanced",
    estimatedDurationMinutes: 3,
    description:
      "Synthesizing varying perspectives, contributing balanced insights, and steering productive dialogue.",
    communicationObjectives: [
      "Acknowledge prior viewpoints before introducing counterarguments",
      "Speak with balanced volume and cadence",
      "Demonstrate active listening cues",
    ],
    suggestedPrompt:
      "In a panel discussion on 'Remote Work vs In-Office Collaboration', articulate a balanced position advocating hybrid flexibility.",
    iconName: "MessageSquare",
  },

  // Personal and Social
  {
    id: "casual-conversation",
    title: "Casual Conversation",
    category: "Personal and Social",
    difficulty: "Beginner",
    estimatedDurationMinutes: 2,
    description:
      "Natural, effortless small talk and engaging banter with acquaintances or peers.",
    communicationObjectives: [
      "Cultivate an approachable, relaxed posture",
      "Use conversational filler-free transitions",
      "Ask open-ended follow-up questions",
    ],
    suggestedPrompt:
      "You are meeting a new peer at a coffee break. Strike up a casual conversation about weekend hobbies or recent travel.",
    iconName: "Coffee",
  },
  {
    id: "storytelling",
    title: "Storytelling",
    category: "Personal and Social",
    difficulty: "Intermediate",
    estimatedDurationMinutes: 3,
    description:
      "Captivate listeners with narrative arc, vocal dynamic modulation, and vivid descriptive language.",
    communicationObjectives: [
      "Modulate vocal pitch and volume to build narrative tension",
      "Use expressive hand gestures to delineate scale and emotion",
      "Deliver a clear punchline or philosophical resolution",
    ],
    suggestedPrompt:
      "Tell a compelling true or imagined story about an unexpected turning point in your life.",
    iconName: "BookOpen",
  },
  {
    id: "debate",
    title: "Debate",
    category: "Personal and Social",
    difficulty: "Advanced",
    estimatedDurationMinutes: 3,
    description:
      "Construct persuasive arguments, anticipate counterpoints, and defend your position with composure.",
    communicationObjectives: [
      "Separate factual claims from subjective emotional appeal",
      "Maintain neutral composure when addressing opposing logic",
      "Conclude with a sharp, memorable closing statement",
    ],
    suggestedPrompt:
      "Argue whether artificial intelligence will create more meaningful creative employment than it displaces.",
    iconName: "Scale",
  },
  {
    id: "introducing-yourself",
    title: "Introducing Yourself",
    category: "Personal and Social",
    difficulty: "Beginner",
    estimatedDurationMinutes: 2,
    description:
      "Deliver a polished 60-to-90-second personal elevator pitch that leaves a memorable impression.",
    communicationObjectives: [
      "State your background, key passion, and current focus succinctly",
      "Smile naturally and look directly into the camera lens",
      "Maintain an energetic, steady pace",
    ],
    suggestedPrompt:
      "Deliver a memorable 90-second introduction of who you are, what drives you, and what you are building next.",
    iconName: "UserCheck",
  },
  {
    id: "expressing-opinions",
    title: "Expressing Opinions",
    category: "Personal and Social",
    difficulty: "Intermediate",
    estimatedDurationMinutes: 2,
    description:
      "Share personal convictions clearly without coming across as aggressive or hesitant.",
    communicationObjectives: [
      "Use clear framing statements ('In my experience', 'The key trade-off is')",
      "Avoid defensive filler words ('basically', 'kind of')",
      "Keep body posture grounded and stable",
    ],
    suggestedPrompt:
      "Express your view on whether social media platforms should enforce strict algorithmic transparency.",
    iconName: "Sparkles",
  },

  // Content Creation
  {
    id: "youtube-video",
    title: "YouTube Video Practice",
    category: "Content Creation",
    difficulty: "Intermediate",
    estimatedDurationMinutes: 3,
    description:
      "Deliver a high-retention video intro, engaging core delivery, and strong call to action.",
    communicationObjectives: [
      "Deliver a hook in the first 8 seconds without stalling",
      "Maintain 85%+ camera lens focal engagement",
      "Vary cadence to prevent vocal monotony",
    ],
    suggestedPrompt:
      "Record a 3-minute video intro and tutorial explaining '3 Productivity Habits That Changed My Focus'.",
    iconName: "Video",
  },
  {
    id: "podcast-speaking",
    title: "Podcast Speaking",
    category: "Content Creation",
    difficulty: "Intermediate",
    estimatedDurationMinutes: 4,
    description:
      "Vocal intimacy, conversational flow, and engaging audio-first narrative presence.",
    communicationObjectives: [
      "Articulate consonants cleanly with consistent mic distance",
      "Balance spontaneous conversational feel with structured points",
      "Embrace short natural pauses instead of vocal fillers",
    ],
    suggestedPrompt:
      "Host a solo podcast segment discussing how deep work habits shape creative output in the digital era.",
    iconName: "Headphones",
  },
  {
    id: "short-form-video",
    title: "Short-form Video Presentation",
    category: "Content Creation",
    difficulty: "Beginner",
    estimatedDurationMinutes: 1,
    description:
      "Crisp 60-second Reels/TikTok/Shorts format demanding high energy and punchy delivery.",
    communicationObjectives: [
      "Zero hesitation in opening statement",
      "High energy delivery (140-160 WPM)",
      "Clear visual gestures in frame",
    ],
    suggestedPrompt:
      "Present 1 powerful communication tip that anyone can apply today in 60 seconds.",
    iconName: "Zap",
  },
];
