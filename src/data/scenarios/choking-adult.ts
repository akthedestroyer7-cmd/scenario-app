import type { Scenario } from "@/lib/scenario-types";

export const chokingAdult: Scenario = {
  id: "choking-adult-01",
  title: "Choking at lunch",
  category: "choking",
  difficulty: 1,
  estimatedMinutes: 3,
  summary: "A man at the next table cannot breathe. What do you do in the first 30 seconds?",
  setting: "public",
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
      patientState: { label: "Standing, clutching throat", severity: "worsening" },
      narrative:
        "You're eating lunch with friends. A man at the next table suddenly stands up, clutching his throat, eyes wide.",
      choices: [
        {
          id: "start-ask",
          milestone: "recognize",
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
      patientState: { label: "Cannot speak or cough", severity: "critical" },
      distraction: 'A bystander shouts, "Give him some water!"',
      narrative:
        "He shakes his head. He can't speak or cough, and his face is turning red.",
      choices: [
        {
          id: "cb-call",
          milestone: "call-911",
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
      patientState: { label: "Airway still blocked", severity: "critical" },
      narrative:
        "Someone is calling 911. He still can't breathe. You're standing next to him.",
      choices: [
        {
          id: "iv-thrusts",
          milestone: "first-intervention",
          text: "Stand behind him and give 5 back blows, then 5 abdominal thrusts. Repeat until the object clears or he becomes unresponsive.",
          quality: "best",
          feedback:
            "This is the Red Cross sequence for a conscious adult. (Other organizations may teach thrusts only; take the course your local instructor teaches.)",
          nextNodeId: "goes-limp",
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
    "goes-limp": {
      kind: "situation",
      id: "goes-limp",
      patientState: { label: "Unresponsive, slumping", severity: "critical" },
      narrative:
        "Mid-thrust, he goes limp and begins to slide toward the floor. He does not respond when you shout his name.",
      choices: [
        {
          id: "gl-cpr",
          text: "Lower him to the floor, make sure 911 is on the way and someone is bringing an AED, then start chest compressions.",
          quality: "best",
          feedback:
            "Right. Once a choking person becomes unresponsive, the response shifts to CPR. Compressions can also help move the object.",
          nextNodeId: "check-mouth",
        },
        {
          id: "gl-thrusts",
          text: "Keep giving abdominal thrusts while he hangs in your arms.",
          quality: "harmful",
          feedback:
            "An unresponsive person should be lowered to the ground and given CPR. Continued thrusts waste time and are hard to do safely.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "gl-wait",
          text: "Lay him down and wait for the paramedics.",
          quality: "harmful",
          feedback:
            "Without breathing he needs compressions now. Waiting costs critical minutes.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "check-mouth": {
      kind: "situation",
      id: "check-mouth",
      patientState: { label: "Receiving compressions", severity: "worsening" },
      narrative:
        "You are doing compressions. A bystander asks whether you should check his mouth.",
      choices: [
        {
          id: "cm-look",
          text: "Quickly look in his mouth. Remove an object only if you can clearly see it, then go straight back to compressions.",
          quality: "best",
          feedback:
            "Right. Look, remove only what you can see, and keep going.",
          nextNodeId: "outcome-good",
        },
        {
          id: "cm-sweep",
          text: "Sweep a finger deep into his throat after every set of compressions.",
          quality: "harmful",
          feedback:
            "Blind sweeps can push the object deeper. Only remove what you can see.",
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