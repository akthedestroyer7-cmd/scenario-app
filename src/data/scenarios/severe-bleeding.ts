import type { Scenario } from "@/lib/scenario-types";

export const severeBleeding: Scenario = {
  id: "severe-bleeding-01",
  title: "Heavy bleeding at work",
  summary:
    "A coworker cuts his forearm badly on broken glass and blood is soaking through his sleeve.",
  category: "bleeding",
  setting: "workplace",
  difficulty: 2,
  estimatedMinutes: 3,
  skills: ["call-for-help", "direct-pressure", "recognize-shock"],
  startNodeId: "start",
  sources: [
    {
      organization: "American Red Cross",
      title: "First Aid/CPR/AED Participant's Manual",
    },
    {
      organization: "American Heart Association",
      title: "Guidelines for First Aid",
    },
  ],
  review: { status: "draft" },
  nodes: {
    start: {
      kind: "situation",
      id: "start",
      patientState: { label: "Conscious, bleeding heavily", severity: "worsening" },
      narrative:
        "A glass panel shatters. Your coworker grabs his forearm, and blood is running through his fingers and soaking his sleeve.",
      choices: [
        {
          id: "sb-best",
          text: "Point at someone and tell them to call 911, then press firmly directly on the wound with a clean cloth or dressing (gloves if available).",
          quality: "best",
          milestone: "call-911",
          feedback:
            "Right. Heavy bleeding needs help on the way and firm, direct pressure right away.",
          nextNodeId: "soaked",
        },
        {
          id: "sb-ok",
          text: "Press firmly on the wound yourself and ask someone to fetch the first-aid kit. You will call 911 if it does not slow down.",
          quality: "acceptable",
          feedback:
            "Pressure is right, but bleeding this heavy needs 911 early. Get help moving as you begin.",
          nextNodeId: "soaked",
        },
        {
          id: "sb-rinse",
          text: "Hold his arm under the tap to wash the wound and look at it closely first.",
          quality: "harmful",
          feedback:
            "Rinsing and inspecting delays the one thing that stops heavy bleeding: firm direct pressure.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "sb-raise",
          text: "Raise his arm above his head and wait to see if the bleeding slows.",
          quality: "harmful",
          feedback:
            "Elevation alone will not control heavy bleeding. Apply firm direct pressure.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    soaked: {
      kind: "situation",
      id: "soaked",
      patientState: { label: "Blood soaking through the cloth", severity: "critical" },
      distraction: 'A coworker says, "Just take the cloth off and check it!"',
      narrative:
        "Within a minute, blood has soaked through the cloth. Your hands are slippery.",
      choices: [
        {
          id: "so-add",
          text: "Put more cloth on top of the soaked one and press even harder, without lifting.",
          quality: "best",
          milestone: "first-intervention",
          feedback:
            "Right. Lifting the dressing can disturb clots that are forming. Add layers on top and keep pressing.",
          nextNodeId: "shaky",
        },
        {
          id: "so-lift",
          text: "Lift the cloth to look at the wound, then replace it with a fresh one.",
          quality: "harmful",
          feedback:
            "Lifting the dressing restarts bleeding and wastes time. Add to the dressing instead.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    shaky: {
      kind: "situation",
      id: "shaky",
      patientState: { label: "Pale, sweaty, light-headed", severity: "worsening" },
      narrative:
        "The bleeding slows. He turns pale and sweaty and says he feels faint.",
      choices: [
        {
          id: "sh-stay",
          text: "Keep pressing, help him lie down, and stay with him until help arrives.",
          quality: "best",
          feedback:
            "Right. Lying down helps if he faints. Stay with him and keep the pressure on.",
          nextNodeId: "outcome-good",
        },
        {
          id: "sh-walk",
          text: "Let him stand and walk to your car so you can drive him to the hospital.",
          quality: "harmful",
          feedback:
            "Moving him risks a fall if he faints, and an ambulance can start care on the way. Keep pressure on and wait for help.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "outcome-good": {
      kind: "outcome",
      id: "outcome-good",
      result: "good",
      summary:
        "The bleeding is controlled and paramedics take over with him awake. Early pressure and early help made the difference.",
      keyTakeaways: [
        "Get someone calling 911 and start firm direct pressure right away.",
        "If blood soaks through, add more layers on top and keep pressing.",
        "Do not lift the dressing to check.",
        "Watch for faintness and stay with the person.",
      ],
    },
    "outcome-poor": {
      kind: "outcome",
      id: "outcome-poor",
      result: "poor",
      summary:
        "Time was lost and blood loss continued. Heavy bleeding can become life-threatening within minutes.",
      keyTakeaways: [
        "Firm, direct pressure is the first step.",
        "Do not rinse, inspect, or lift the dressing.",
        "Call for help early.",
      ],
    },
  },
};
