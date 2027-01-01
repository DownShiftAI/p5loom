// The sketch gallery: p5.js sketches that run in code mode (site/sketches/<id>.js). The first comment of each file says
// what it shows, so the words on the page and the words in the code cannot drift.
//
// The ideas marked with a challenge come from The Coding Train by Daniel Shiffman. The code here was written for this
// site, and each page links to the original video and code.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const SKETCH_SOURCE = join(dirname(fileURLToPath(import.meta.url)), "sketches");
export const CHALLENGES = "https://thecodingtrain.com/challenges/";

// id | title | the challenge it follows, if any | height of the canvas, if not 400
const LIST = {
  train: {
    "Motion and particles": `
starfield | Starfield | 1-starfield
purple-rain | Purple rain | 4-purple-rain
solar-system | Solar system | 7-solar-system-2d
mitosis | Mitosis | 6-mitosis-simulation
fireworks | Fireworks | 27-fireworks
particle-system | Smoke | 78-simple-particle-system
snowfall | Snowfall | 88-snowfall
bouncing-logo | Bouncing logo | 131-bouncing-dvd-logo
elastic-collisions | Elastic collisions | 184-elastic-collisions
plinko | Galton board | 62-plinko-with-matterjs
attraction | Attraction and repulsion | 56-attraction-and-repulsion-forces
black-hole | Black hole | 144-2d-black-hole-visualization`,
    "Living things": `
flocking | Flocking | 124-flocking-simulation
steering | Steering dots | 59-steering-behaviors
smart-rockets | Smart rockets | 29-smart-rockets-in-p5js
flow-field | Flow field | 24-perlin-noise-flow-field
soft-body | Soft body | 177-soft-body-character
inverse-kinematics | Reaching arms | 64-kinematics`,
    "Physics": `
double-pendulum | Double pendulum | 93-double-pendulum
simple-pendulum | Pendulum wave | 159-simple-pendulum
springs | Springs | 160-spring-forces
lorenz-attractor | Lorenz attractor | 12-lorenz-attractor
water-ripple | Water ripples | 102-2d-water-ripple
fire | Fire | 103-fire-effect`,
    "Fractals and growth": `
fractal-tree | Fractal tree | 14-fractal-trees-recursive
l-system | L-system plant | 16-l-system-fractal-trees
space-colonization | Growing tree | 17-fractal-trees-space-colonization
mandelbrot | Mandelbrot set | 21-mandelbrot-set-with-p5js
julia-set | Julia set | 22-julia-set
barnsley-fern | Barnsley fern | 108-barnsley-fern
chaos-game | Chaos game | 123-chaos-game
koch-snowflake | Koch snowflake | 129-koch-fractal-snowflake
dragon-curve | Dragon curve | 185-dragon-curve
hilbert-curve | Hilbert curve | c3-hilbert-curve
apollonian-gasket | Apollonian gasket | 182-apollonian-gasket
toothpicks | Toothpicks | 126-toothpicks
dla-tree | Coral growth | 34-diffusion-limited-aggregation
brownian-snowflake | Brownian snowflake | 127-brownian-tree-snowflake`,
    "Real data": `
climate-spiral | Climate spiral | 178-climate-spiral | 448`,
    "Simple rules, big patterns": `
game-of-life | Game of Life | 85-the-game-of-life
langtons-ant | Langton's ant | 89-langtons-ant
wolfram-rules | Wolfram's rules | 179-wolfram-ca
sandpiles | Sandpiles | 107-sandpiles
falling-sand | Falling sand | 180-falling-sand
reaction-diffusion | Reaction and diffusion | 13-reaction-diffusion
ten-print | 10 PRINT | 76-10Print
wave-function-collapse | Wave function collapse | 171-wave-function-collapse`,
    "How programs think": `
maze-generator | Maze generator | 10-dfs-maze-generator
a-star | A* path finding | 51-a-pathfinding-algorithm
bubble-sort | Bubble sort | 114-bubble-sort-visualization
quicksort | Quicksort | 143-quicksort
travelling-salesperson | Travelling salesperson | 35-traveling-salesperson
quadtree | Quadtree | 98-quadtree
self-avoiding-walk | Self-avoiding walk | 162-self-avoiding-walk
gift-wrapping | Gift wrapping | 148-gift-wrapping`,
    "Curves and patterns": `
superellipse | Superellipse | 19-superellipse
supershape | Supershape | 23-2d-supershapes
rose-curve | Rose curve | 55-mathematical-rose-patterns
maurer-rose | Maurer rose | c1-maurer-rose
spirograph | Spirograph | 61-fractal-spirograph
lissajous-table | Lissajous table | 116-lissajous-curve-table | 448
heart-curve | Heart curve | 134-heart-curve
polar-noise-loop | Noise loop | 136-polar-noise-loops
circle-morphing | Circle to triangle | 81-circle-morphing
bezier-curve | Bezier curve | 163-bezier-curves
phyllotaxis | Sunflower seeds | 30-phyllotaxis
islamic-pattern | Islamic star pattern | 54-islamic-star-patterns
kaleidoscope | Kaleidoscope | 155-kaleidoscope-snowflake
clock | Clock | 74-clock`,
    "Space and light": `
metaballs | Metaballs | 28-metaballs
marching-squares | Marching squares | c5-marching-squares
worley-noise | Worley noise | c4-worley-noise
poisson-disc | Poisson disc sampling | 33-poisson-disc-sampling
circle-packing | Circle packing | 50-animated-circle-packing
random-walker | Random walker | 53-random-walker-with-vectors-and-levy-flight
ray-casting | Ray casting | 145-ray-casting-2d
ray-caster-3d | Walk in a maze | 146-rendering-ray-casting
dithering | Dithering | 90-dithering
noise-terrain | Flying over hills | 11-3d-terrain-generation-with-perlin-noise
cube-wave | Cube wave | 86-cube-wave-by-bees-and-bombs
cube-projection | Turning cube | 112-3d-rendering-with-rotation-and-projection
menger-sponge | Menger sponge | 2-menger-sponge`,
    "Games": `
snake | Snake | 3-snake-game
flappy-bird | Flappy bird | 31-flappy-bird
pong | Pong | 67-pong
tic-tac-toe | Tic-tac-toe | 154-tic-tac-toe-minimax`,
  },
  maths: {
    "Angles and waves": `
unit-circle | Sine and cosine
fourier-series | Fourier series | 125-fourier-series
epicycles | Draw with circles | 130-drawing-with-fourier-transform-and-epicycles
conic-sections | Conic sections
pythagoras | Pythagoras by moving pieces`,
    "Change and area": `
tangent-line | Slope and tangent
area-under-curve | Area under a curve
taylor-series | Taylor series
vector-field | Predators and prey`,
    "Numbers": `
sieve-of-eratosthenes | Sieve of Eratosthenes
prime-spiral | Prime spiral | 167-prime-spiral
times-tables | Times tables on a circle | 133-time-tables-cardioid-visualization
recaman-sequence | Recaman's sequence | 110-recamans-sequence
collatz | Collatz conjecture | c2-collatz-conjecture
golden-spiral | Fibonacci spiral`,
    "Finding pi": `
pi-by-chance | Pi by chance | 95-approximating-the-value-of-pi
buffon-needle | Buffon's needle | 176-buffon-needle
leibniz-pi | Leibniz's series for pi | 140-pi-leibniz
pi-collisions | Pi from collisions | 139-calculating-digits-of-pi-with-collisions`,
    "Chance": `
central-limit | Why the bell curve is everywhere`,
    "The plane and beyond": `
matrix-transform | What a matrix does
complex-multiplication | Multiplying complex numbers
newton-fractal | Newton fractal
voronoi | Voronoi cells
tesseract | Tesseract | 113-4d-hypercube-aka-tesseract`,
  },
};

const firstWords = (source) => /^\/\/ (.+)/.exec(source)[1];

export const SKETCHES = Object.entries(LIST).flatMap(([set, groups]) =>
  Object.entries(groups).flatMap(([group, lines]) =>
    lines.trim().split("\n").map((row) => {
      const [id, title, challenge = "", height = "400"] = row.split("|").map((s) => s.trim());
      const source = readFileSync(join(SKETCH_SOURCE, `${id}.js`), "utf8").replace(/\r\n/g, "\n");
      const controls = (source.match(/createSlider|createCheckbox/g) ?? []).length;
      return { id, title, set, group, challenge, height: Number(height), controls, source, summary: firstWords(source) };
    }),
  ),
);
