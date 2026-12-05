import type { Scenario } from "@/lib/scenario-types";

export const strokeFast: Scenario = {
  id: "stroke-fast-01",
  title: "Slurred speech at dinner",
  summary:
    "Your grandfather's words slur and his smile looks lopsided. Recognize the signs and act fast.",
  category: "medical",
  setting: "home",
  difficulty: 1,
  estimatedMinutes: 3,
  skills: ["recognize-stroke", "call-for-help"],
  startNodeId: "start",
  sources: [
    {
      organization: "American Heart Association / American Stroke Association",
      title: "Stroke warning signs (F.A.S.T.)",
    },
  ],
  review: { status: "draft" },
  nodes: {
    start: {
      kind: "situation",
      id: "start",
      patientState: { label: "Speech slurred, smile lopsided", severity: "worsening" },
      narrative:
        "You are having dinner with your grandfather when his words start to slur. One side of his smile looks lower than the other, and he says his right arm feels strange.",
      choices: [
        {
          id: "st-check",
          text: "Check quickly: ask him to smile, lift both arms, and repeat a simple sentence.",
          quality: "best",
          milestone: "recognize",
          feedback:
            "Right. Face, arm, and speech form a fast check that helps you recognize a stroke.",
          nextNodeId: "positive",
        },
        {
          id: "st-rest",
          text: "Tell him to lie down and rest, and see how he feels in an hour.",
          quality: "harmful",
          feedback:
            "Stroke symptoms need emergency care right away. Treatment works best the sooner it starts.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "st-aspirin",
          text: "Give him an aspirin, since it is good for the heart.",
          quality: "harmful",
          feedback:
            "Do not give medicine. Some strokes involve bleeding in the brain, and aspirin can make that worse.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    positive: {
      kind: "situation",
      id: "positive",
      patientState: { label: "Face drooping, arm weak, speech slurred", severity: "critical" },
      narrative:
        "His smile droops on one side, his right arm drifts downward when he lifts both, and he cannot repeat the sentence clearly.",
      choices: [
        {
          id: "po-call",
          text: "Call 911 now, say you suspect a stroke, and note the time his symptoms started.",
          quality: "best",
          milestone: "call-911",
          feedback:
            "Right. Time matters, and the exact start time helps the medical team decide on treatment.",
          nextNodeId: "waiting",
        },
        {
          id: "po-drive",
          text: "Drive him to the hospital yourself.",
          quality: "acceptable",
          feedback:
            "Calling 911 is better: paramedics can start care and alert the hospital before you arrive.",
          nextNodeId: "waiting",
        },
        {
          id: "po-wait",
          text: "Wait a few minutes to see if it passes first.",
          quality: "harmful",
          feedback:
            "Even if symptoms fade, it can be a warning stroke. Call 911 right away.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    waiting: {
      kind: "situation",
      id: "waiting",
      patientState: { label: "Awake, frightened", severity: "stable" },
      distraction: 'A relative offers, "Give him a glass of water to help him talk."',
      narrative:
        "Help is on the way. He is awake but frightened and says he is thirsty.",
      choices: [
        {
          id: "wa-stay",
          text: "Stay with him, keep him calm and comfortable, give nothing to eat or drink, and gather his medication list.",
          quality: "best",
          milestone: "first-intervention",
          feedback:
            "Right. Calm support and a medication list help the team, and nothing by mouth avoids choking.",
          nextNodeId: "outcome-good",
        },
        {
          id: "wa-water",
          text: "Give him a sip of water.",
          quality: "harmful",
          feedback:
            "Stroke can affect swallowing, which makes choking more likely. Give nothing by mouth.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "outcome-good": {
      kind: "outcome",
      id: "outcome-good",
      result: "good",
      summary:
        "Paramedics arrive quickly and he gets to hospital care early, with the start time of his symptoms noted.",
      keyTakeaways: [
        "F.A.S.T.: Face, Arm, Speech, Time to call 911.",
        "Note when symptoms started.",
        "Do not give food, drink, or medicine.",
      ],
    },
    "outcome-poor": {
      kind: "outcome",
      id: "outcome-poor",
      result: "poor",
      summary:
        "Valuable time passed before he reached emergency care. With stroke, every minute counts.",
      keyTakeaways: [
        "Do not wait for symptoms to pass.",
        "Call 911 instead of waiting or driving.",
        "Avoid giving medicine or drink.",
      ],
    },
  },
};
