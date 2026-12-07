
const mockAnalysis = {
  requirements: [
    {
      title: "Student placement application",
      category: "Core functionality",
      status: "confirmed",
      evidence: "mobile application for college students",
      explanation: "The client explicitly requested a mobile application for college students."
    },
    {
      title: "Placement drive information",
      category: "Feature",
      status: "confirmed",
      evidence: "view placement drive details",
      explanation: "Students must be able to view placement drive information."
    },
    {
      title: "On-campus job listings",
      category: "Feature",
      status: "confirmed",
      evidence: "on-campus company job openings",
      explanation: "The application must display on-campus company job openings."
    },
    {
      title: "Application interaction",
      category: "Feature",
      status: "unclear",
      evidence: "job openings",
      explanation: "The client has not clarified whether students can only view openings or apply through the app."
    }
  ],

  ambiguous_items: [
    {
      phrase: "focused on freshers",
      reason: "The exact eligibility criteria for freshers have not been defined.",
      question: "Should listings be restricted to fresh graduates, or should all eligible students be able to view them?"
    }
  ],

  missing_decisions: [
    {
      decision: "Placement listing management",
      reason: "The method for adding and updating placement information is unspecified.",
      question: "Who will manage and update placement drive information?"
    },
    {
      decision: "Student authentication",
      reason: "Login and student verification requirements are not specified.",
      question: "Should students log in using their college credentials?"
    }
  ],

  draft_brief: {
    project_overview:
      "A mobile application for college students to view placement drive details and on-campus company job openings.",

    objectives: [
      "Provide students with access to placement drive information.",
      "Display on-campus company job openings."
    ],

    confirmed_scope: [
      "Develop a mobile application for college students.",
      "Display placement drive details.",
      "Display on-campus company job openings."
    ],

    scope_to_confirm: [
      "Eligibility criteria for freshers.",
      "Required information fields for placement drives.",
      "Whether students can apply through the application.",
      "Student login and authentication requirements.",
      "How placement information will be managed."
    ],

    deliverables: [
      "Mobile application for college students.",
      "Placement drive information viewing functionality.",
      "On-campus job opening viewing functionality."
    ],

    proposed_deliverables: [
      "Administrative dashboard for managing placement information.",
      "Notifications for upcoming placement drives."
    ],

    timeline: "To be confirmed",

    constraints: [
      "The application should support students from all departments."
    ]
  },

  checklist: [
    "Develop the mobile application for college students.",
    "Implement placement drive details viewing functionality.",
    "Implement on-campus job opening viewing functionality."
  ],

  client_questions: [
    {
      question: "Which mobile platforms should the application support?",
      priority: "High",
      reason: "This affects the application's technical architecture and development approach."
    },
    {
      question: "Who will add and update placement drive information?",
      priority: "High",
      reason: "This determines the requirements for managing placement information."
    },
    {
      question: "Should students only view job openings, or should they also be able to apply?",
      priority: "High",
      reason: "This determines whether application submission functionality is required."
    },
    {
      question: "Should students log in using their college credentials?",
      priority: "Medium",
      reason: "This clarifies authentication and student verification requirements."
    }
  ]
};

export default mockAnalysis;
