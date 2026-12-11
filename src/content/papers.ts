export const publications = [
  {
    year: "2026",
    title: "KRAFT: Keypoint Robust and Adaptive Feature Tracking",
    authors: "Jaroslav Venjarski, Gregor Rozinaj, Ivan Minárik, Šimon Tibenský",
    venue: "IEEE Access · Vol. 14",
    summary:
      "An efficient feature-matching method for small-baseline stereo that combines adaptive gradient thresholds with Q-NCC and reaches 98.9% precision on human-centric datasets.",
    url: "https://doi.org/10.1109/ACCESS.2025.3649147",
  },
  {
    year: "2025",
    title: "Novel View Synthesis using Landmark-based Warping",
    authors:
      "Jaroslav Venjarski, Richard Filák, Vivek Dwivedi, Stanislav Šidla, Gregor Rozinaj",
    venue: "ELMAR · Zadar, Croatia",
    summary:
      "A lightweight real-time method for synthesizing a seamless middle facial view using extended face landmarks, Delaunay triangulation, and affine warping.",
    url: "https://doi.org/10.1109/ELMAR66948.2025.11194026",
  },
  {
    year: "2024",
    title: "Keypoint-Based Foreground-Background Image Segmentation",
    authors:
      "Jaroslav Venjarski, Ľuboš Likó, Šimon Tibenský, Marek Vančo, Gregor Rozinaj",
    venue: "ELMAR · Zadar, Croatia",
    summary:
      "A practical segmentation method that combines keypoints and contours for precise foreground extraction in shifted stereo imagery.",
    url: "https://doi.org/10.1109/ELMAR62909.2024.10694427",
  },
  {
    year: "2023",
    title:
      "Analyzing Classical and LDI Depth-Aware Image Stitching for Enhanced Virtual View Representation",
    authors: "Jaroslav Venjarski, Šimon Tibenský, Gregor Rozinaj",
    venue: "IWSSIP · 30th International Conference",
    summary:
      "A comparative analysis showing how Layered Depth Images reduce artifacts and geometric distortion compared with classical stitching.",
    url: "https://doi.org/10.1109/IWSSIP58668.2023.10180238",
  },
  {
    year: "2022",
    title: "Automatic Image Stitching for Stereo Spherical Image",
    authors: "Jaroslav Venjarski, Vivek Dwivedi, Gregor Rozinaj",
    venue: "ELMAR · Zadar, Croatia",
    summary:
      "An investigation of automated local-feature stitching and the depth-related limitations of traditional 2D methods in close-range 3D scenes.",
    url: "https://doi.org/10.1109/ELMAR55880.2022.9899821",
  },
];
export const works = [
  { id: "kraft", paper: 0, title: "KRAFT" },
  { id: "viewpoints", paper: 1, title: "Novel View Synthesis" },
  { id: "stitching", paper: 3, title: "Depth-Aware Stitching" },
];
