import DataManifest from "./manifest.js";

export const resources = [
  ...DataManifest,
  { name: "pacman-sprite", type: "image", src: "/data/img/pacman.png" },
  { name: "chomp-sfx", type: "audio", src: "/data/sfx/" }
];
