import type { Scenario } from "../../../lib/scenario-types";

export const chokingAdult: Scenario = {
  id: "choking-adult-01",
  title: "Choking at lunch",
  category: "choking",
  difficulty: 1,
  estimatedMinutes: 3,
  skills: ["recognize-choking", "call-for-help", "choking-response"],
  startNodeId: "start",
  sources: [
    {
      organization: "American Red Cross",
      title: "First Aid/CPR/AED Participant's Manual",
    },
  ],
  review: { status: "draft" },
  nodes: {
    start: {
      kind: "situation",
      id: "start",
      narrative:
        "You're eating lunch with friends. A man at the next table suddenly stands up, clutching his throat, eyes wide.",
      choices: [
        {
          id: "start-ask",
          text: "Go over and ask: \"Are you choking? Can you speak?\"",
          quality: "best",
          feedback:
            "Right. Checking first tells you whether he is choking and whether his airway is fully blocked.",
          nextNodeId: "cannot-breathe",
        },
        {
          id: "start-slap",
          text: "Immediately slap him hard on the back.",
          quality: "acceptable",
          feedback:
            "Back blows are part of the response, but assess first. If he can cough forcefully, you should let him cough.",
          nextNodeId: "cannot-breathe",
        },
        {
          id: "start-manager",
          text: "Run to find a restaurant manager.",
          quality: "harmful",
          feedback:
            "Every second counts with a blocked airway. Stay with the person and send someone else for help.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "cannot-breathe": {
      kind: "situation",
      id: "cannot-breathe",
      narrative:
        "He shakes his head. He can't speak or cough, and his face is turning red.",
      choices: [
        {
          id: "cb-call",
          text: "Point at a specific person and say \"Call 911 now!\", then start helping him.",
          quality: "best",
          feedback:
            "Right. Pointing at one person avoids everyone assuming someone else called.",
          nextNodeId: "intervene",
        },
        {
          id: "cb-water",
          text: "Hand him a glass of water.",
          quality: "harmful",
          feedback:
            "He can't swallow with a blocked airway, and liquid won't clear it.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "cb-wait",
          text: "Wait a moment to see if it passes.",
          quality: "harmful",
          feedback:
            "A completely blocked airway will not clear itself. Act now.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    intervene: {
      kind: "situation",
      id: "intervene",
      narrative:
        "Someone is calling 911. He still can't breathe. You're standing next to him.",
      choices: [
        {
          id: "iv-thrusts",
          text: "Stand behind him and give 5 back blows, then 5 abdominal thrusts. Repeat until the object clears or he becomes unresponsive.",
          quality: "best",
          feedback:
            "This is the Red Cross sequence for a conscious adult. (Other organizations may teach thrusts only; take the course your local instructor teaches.)",
          nextNodeId: "outcome-good",
        },
        {
          id: "iv-sweep",
          text: "Reach into his mouth and sweep with your finger.",
          quality: "harmful",
          feedback:
            "Blind finger sweeps can push the object deeper. Only remove an object you can clearly see.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "outcome-good": {
      kind: "outcome",
      id: "outcome-good",
      result: "good",
      summary:
        "The object comes loose and he starts to breathe and cough. You stay with him until paramedics arrive.",
      keyTakeaways: [
        "Recognize choking: cannot speak, cough, or breathe.",
        "Assign someone specific to call 911.",
        "Act promptly; do not wait.",
      ],
    },
    "outcome-poor": {
      kind: "outcome",
      id: "outcome-poor",
      result: "poor",
      summary:
        "Valuable time was lost and the airway stayed blocked. In a real emergency, this delay can be fatal.",
      keyTakeaways: [
        "A fully blocked airway needs immediate action.",
        "Don't give food or drink, and don't do blind finger sweeps.",
        "Stay with the person and send others for help.",
      ],
    },
  },
};