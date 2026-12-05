import type { Scenario } from "@/lib/scenario-types";

export const anaphylaxis: Scenario = {
  id: "anaphylaxis-01",
  title: "Severe allergic reaction",
  summary:
    "A friend with a known peanut allergy eats a cookie and starts wheezing. Hives are spreading.",
  category: "medical",
  setting: "public",
  difficulty: 2,
  estimatedMinutes: 3,
  skills: ["recognize-anaphylaxis", "use-auto-injector", "call-for-help"],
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
      patientState: { label: "Hives, wheezing, throat tightening", severity: "critical" },
      narrative:
        "At a team party, your friend takes a bite of a cookie. A few minutes later she says her throat feels tight. Hives are spreading across her neck and she is wheezing. She has a known peanut allergy.",
      choices: [
        {
          id: "an-best",
          text: "Recognize a severe allergic reaction, send a specific person to call 911, and ask if she has an epinephrine auto-injector with her.",
          quality: "best",
          milestone: "call-911",
          feedback:
            "Right. A known allergy plus breathing trouble and hives is an emergency. Get help coming and find her injector.",
          nextNodeId: "inject",
        },
        {
          id: "an-pill",
          text: "Give her an antihistamine pill and watch to see if it helps.",
          quality: "harmful",
          feedback:
            "Antihistamines act too slowly for a severe reaction. Epinephrine is the fast treatment, so do not delay it.",
          nextNodeId: "outcome-poor",
        },
        {
          id: "an-breathe",
          text: "Tell her to take slow breaths and sit quietly.",
          quality: "harmful",
          feedback:
            "A reaction with breathing trouble can worsen quickly. Act at once.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    inject: {
      kind: "situation",
      id: "inject",
      patientState: { label: "Struggling to breathe", severity: "critical" },
      distraction: 'A friend says, "Maybe wait a few more minutes and see."',
      narrative:
        "She nods and points to her bag. Inside is an auto-injector prescribed for her. Her breathing is getting harder.",
      choices: [
        {
          id: "in-use",
          text: "Help her use it now: follow the device instructions and inject into the outer thigh, even through clothing.",
          quality: "best",
          milestone: "first-intervention",
          feedback:
            "Right. Epinephrine is the first-line treatment and speed matters. Most devices work through clothing.",
          nextNodeId: "after",
        },
        {
          id: "in-wait",
          text: "Wait to see if the hives fade before using the injector.",
          quality: "harmful",
          feedback:
            "Waiting is the most dangerous option. Use epinephrine as soon as a severe reaction is recognized.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    after: {
      kind: "situation",
      id: "after",
      patientState: { label: "Symptoms easing", severity: "stable" },
      narrative:
        "A few minutes after the injection she says she feels much better and wants to go back to the party.",
      choices: [
        {
          id: "af-stay",
          text: "Keep her with you, make sure 911 is still coming, and note the time of the injection to tell paramedics.",
          quality: "best",
          feedback:
            "Right. Symptoms can return, and she needs medical evaluation even if she feels fine.",
          nextNodeId: "outcome-good",
        },
        {
          id: "af-go",
          text: "Let her go back, since she feels fine now.",
          quality: "harmful",
          feedback:
            "Symptoms can return after the medicine wears off. She needs to be evaluated by medical professionals.",
          nextNodeId: "outcome-poor",
        },
      ],
    },
    "outcome-good": {
      kind: "outcome",
      id: "outcome-good",
      result: "good",
      summary:
        "Paramedics arrive and take over while she is stable. Fast epinephrine and an early call gave her the best chance.",
      keyTakeaways: [
        "Hives plus breathing trouble after an allergen is an emergency.",
        "Use epinephrine quickly, on the outer thigh, following the device instructions.",
        "Call 911 even if she improves.",
        "Note the time of the injection for responders.",
      ],
    },
    "outcome-poor": {
      kind: "outcome",
      id: "outcome-poor",
      result: "poor",
      summary:
        "Treatment was delayed while her breathing got worse. Severe allergic reactions can become life-threatening within minutes.",
      keyTakeaways: [
        "Do not wait for symptoms to pass.",
        "Antihistamines are not a substitute for epinephrine.",
        "Call 911 and stay with her.",
      ],
    },
  },
};
