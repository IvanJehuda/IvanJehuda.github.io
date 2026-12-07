/* Scene colours, measured from the references in taste/ghibli-daylight and tuned in the
   approved spike. Day and night share every shape; only the light changes. */

export type Mode = "day" | "night";
export type CloudTones = { lit: string; body: string; shade: string };
export type Stops = [number, string][];

export type ScenePalette = {
  sky: Stops;
  cloud: CloudTones;
  cloudFar: CloudTones;
  streak: string;
  field: [string, string, string];
  haze: string; // "r,g,b" so it can take any alpha
  flowers: string[];
  grass: string[];
};

export const PALETTES: Record<Mode, ScenePalette> = {
  day: {
    sky: [[0, "#2878a3"], [0.34, "#3a8db2"], [0.56, "#8fc8e0"], [0.7, "#d9ebf0"], [0.74, "#eedee1"]],
    cloud: { lit: "#fff0db", body: "#f4e4e8", shade: "#c9b1b9" },
    cloudFar: { lit: "#fefff9", body: "#e9eef2", shade: "#cdd3df" },
    streak: "#bfe4f5",
    field: ["#d4e28e", "#a9d159", "#6aa15f"],
    haze: "238,222,225",
    flowers: ["#f585cf", "#eebbc2", "#f0abb0", "#fefff9", "#a99ad6", "#e6d24a"],
    grass: ["#5b8448", "#6aa15f", "#8fbf4f", "#a9d159"],
  },
  night: {
    sky: [[0, "#0d1834"], [0.35, "#1b2f5e"], [0.58, "#34497f"], [0.7, "#5b5f93"], [0.74, "#77709d"]],
    cloud: { lit: "#c8c6ec", body: "#6e6fa3", shade: "#3a3c6b" },
    cloudFar: { lit: "#8f93c4", body: "#4f5687", shade: "#333a66" },
    streak: "#4b5f96",
    field: ["#3f5b63", "#2e4a4d", "#1c3034"],
    haze: "90,92,140",
    flowers: ["#b9a6e8", "#8fa4d6", "#d9d6f2", "#7d7fbf", "#e8e2a8", "#c48fc8"],
    grass: ["#1f3a35", "#2c4b44", "#3b5d52", "#4a6b5e"],
  },
};

/** The cloud wall between the projects and the skills: cool white and blue-grey rather
    than the hero's sunset blush, so the descent into the skills reads clear, not pink. */
export const CLOUD_COOL: Record<Mode, CloudTones> = {
  day: { lit: "#fefff9", body: "#e6edf1", shade: "#b7c5d2" },
  night: PALETTES.night.cloud,
};
export const HAZE_COOL: Record<Mode, string> = { day: "230,237,241", night: PALETTES.night.haze };

/** The sky above the clouds, where the projects float. */
export const SKY_HIGH: Record<Mode, Stops> = {
  day: [[0, "#2878a3"], [0.5, "#56aab4"], [1, "#bfe4f5"]],
  night: [[0, "#0d1834"], [0.6, "#1b2f5e"], [1, "#34497f"]],
};

/** The meadow seen from above, late in the afternoon. */
export const FIELD_HIGH: Record<Mode, Stops> = {
  day: [[0, "#cfe39a"], [0.5, "#b4d66a"], [1, "#8fbf4f"]],
  night: [[0, "#33504f"], [0.5, "#2a4644"], [1, "#203836"]],
};
