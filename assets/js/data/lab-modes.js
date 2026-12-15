export const LAB_MODES = {
  cases: "Bug Hunter",
  reverse: "Reverse Learning",
  mystery: "Daily Mystery",
  sprint: "Bug Sprint"
};

export const labModeEnabled = (settings, mode) => settings?.modes?.[mode] !== false;

export const LAB_COPY = {
  heading: ["Hero heading", "Let’s play"],
  accent: ["Highlighted heading text", "with code!"],
  intro: ["Hero introduction", "Fix a tiny bug, guess an answer, or make the computer say hello."],
  start: ["First case button", "Fix a tiny bug"],
  practice: ["Continue practising button", "Keep practising"],
  output: ["Reverse Learning button", "Try an output puzzle"],
  casesIntro: ["Bug Hunter introduction", "Fix one small mistake and check your answer."],
  reverseIntro: ["Reverse Learning introduction", "See the result, then write a short line of code to print it."],
  sprintIntro: ["Bug Sprint tile", "Spot bugs against the clock"]
};
