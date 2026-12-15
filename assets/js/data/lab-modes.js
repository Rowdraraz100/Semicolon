export const LAB_MODES = {
  cases: "Bug Hunter",
  reverse: "Reverse Learning",
  mystery: "Daily Mystery",
  sprint: "Bug Sprint"
};

export const labModeEnabled = (settings, mode) => settings?.modes?.[mode] !== false;
