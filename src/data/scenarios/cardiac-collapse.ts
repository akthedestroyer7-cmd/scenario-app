import type { Scenario } from "@/lib/scenario-types";

export const cardiacCollapse: Scenario = {
  id: "cardiac-collapse-01",
  title: "Someone collapses",
  category: "cardiac",
  difficulty: 2,
  estimatedMinutes: 4,
  summary: "Someone collapses at the gym and is not moving. Can you get help moving and start CPR?",
  setting: "public",
  skills: ["check-responsiveness", "call-for-help", "hands-only-cpr", "use-aed"],
  startNodeId: "start",
  sources: [
    {
      organization: "American Heart Association",
      title: "Hands-Only CPR",
    },
  ],
  review: { status: "draft" },
  nodes: {
    start: {
      kind: "situation",
      id: "start",
      patientState: { label: "Collapsed, motionless", severity: "worsening" },
      narrative:
        "You're at the gym. A man on a nearby treadmill suddenly falls and lies motionless on the floor.",
      choices: [
        {
          id: "start-check",
          milestone: "recognize",
          text: "Make sure the area is safe, then tap his shoulders and shout, \"Are you OK?\"",
          quality: "best",
          feedback:
            "Right. Check that it's safe, then check for a response. Watch his breathing at the same time.",
          nextNodeId: "no-response",
        },
        {
          id: "start-lift",
          text: "Pull him up into a sitting position.",
          quality: "harmful",
          feedback:
            "Moving him wastes time and can cause injury. Check him where he lies.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "start-wait",
          text: "Give him space and wait to see if he wakes up.",
          quality: "harmful",
          feedback: "Waiting delays care. Check on him right away.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "no-response": {
      kind: "situation",
      id: "no-response",
      patientState: { label: "Unresponsive, not breathing normally", severity: "critical" },
      distraction: 'Someone calls out, "Do not touch him, wait for the ambulance!"',
      narrative:
        "He doesn't respond. He isn't breathing, or only gasps occasionally. People are gathering around you.",
      choices: [
        {
          id: "nr-call",
          milestone: "call-911",
          text: "Point at one person: \"Call 911!\" Point at another: \"Get an AED!\" Then begin helping him.",
          quality: "best",
          feedback:
            "Right. Giving specific people specific jobs gets help moving while you start.",
          nextNodeId: "start-cpr",
        },
        {
          id: "nr-run",
          milestone: "call-911",
          text: "Run to the front desk to call 911 yourself.",
          quality: "acceptable",
          feedback:
            "Getting help is right, but leaving him alone costs time. Direct someone else to call so you can start immediately.",
          nextNodeId: "start-cpr",
        },
        {
          id: "nr-breaths",
          text: "Give him two rescue breaths before anything else.",
          quality: "acceptable",
          feedback:
            "Rescue breaths are taught in full CPR courses, but for an untrained bystander, starting chest compressions right away matters most.",
          nextNodeId: "start-cpr",
        },
      ],
    },
    "start-cpr": {
      kind: "situation",
      id: "start-cpr",
      patientState: { label: "Needs compressions now", severity: "critical" },
      narrative:
        "Someone is calling 911 and another person has gone for the AED. You kneel beside him.",
      choices: [
        {
          id: "cpr-push",
          milestone: "first-intervention",
          text: "Put the heel of your hand on the center of his chest and push hard and fast, about 100 to 120 times a minute, letting the chest rise fully between pushes.",
          quality: "best",
          feedback:
            "Right. Hard and fast in the center of the chest. Compressions keep blood moving to the brain until help arrives.",
          nextNodeId: "aed",
        },
        {
          id: "cpr-gentle",
          text: "Press gently so you don't hurt him.",
          quality: "harmful",
          feedback:
            "Gentle pressure doesn't move blood. Compressions need to be deep, about 2 inches (5 cm) in an adult. Rib injuries can happen and are not a reason to hold back.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "cpr-pulse",
          text: "Compress for a few seconds, then stop to check his pulse.",
          quality: "harmful",
          feedback:
            "Pulse checks are unreliable for untrained people, and every pause reduces blood flow. Keep going.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    aed: {
      kind: "situation",
      id: "aed",
      patientState: { label: "Compressions in progress", severity: "worsening" },
      narrative:
        "You keep pushing. The AED arrives and the person who brought it looks at you for direction.",
      choices: [
        {
          id: "aed-use",
          text: "Turn it on, attach the pads as shown in the pictures, follow its voice prompts, and resume compressions as soon as it tells you to.",
          quality: "best",
          feedback:
            "Right. An AED talks you through every step and can restore a normal heart rhythm.",
          nextNodeId: "outcome-good",
        },
        {
          id: "aed-skip",
          text: "Skip the AED and just keep compressing until the ambulance arrives.",
          quality: "acceptable",
          feedback:
            "Compressions help, but an AED can fix the rhythm itself. Use it as soon as it arrives.",
          nextNodeId: "outcome-good",
        },
      ],
    },
    "outcome-good": {
      kind: "outcome",
      id: "outcome-good",
      result: "good",
      summary:
        "Compressions and the AED keep him going until paramedics take over. Starting early gave him his best chance.",
      keyTakeaways: [
        "Check for a response and breathing, then call for help.",
        "Give specific people specific jobs: call 911, bring the AED.",
        "Push hard and fast in the center of the chest without long pauses.",
        "Use an AED as soon as one arrives and follow its prompts.",
      ],
    },
    "outcome-poor": {
      kind: "outcome",
      id: "outcome-poor",
      result: "poor",
      summary:
        "Delays and weak or interrupted compressions cost him precious time. In real cardiac arrest, every minute without effective CPR lowers the chance of survival.",
      keyTakeaways: [
        "Check him where he lies. Do not move him.",
        "Do not wait: act and call 911 immediately.",
        "Compressions must be deep and fast, with minimal pauses.",
      ],
    },
  },
};