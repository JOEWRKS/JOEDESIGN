# Motion library

Read this when a screen's transitions, interactions or easing are being decided or built.
It holds the choice; [motion.js](../assets/motion/motion.js) and
[motion.css](../assets/motion/motion.css) hold working code with no dependencies, and
[gallery.html](../assets/motion/gallery.html) shows every piece running (serve the folder).
Copy only the functions and style blocks a page uses. In a project that already has a motion
library, build the same behaviour with it.

A page looks generated when every block fades up on scroll, every card grows on hover and
everything shares one duration. That motion says nothing: it would fit any other page equally
well. Good motion answers a question the visitor has at that moment: where did it go, what
belongs together, what did my press do, how far am I.

## Choose

1. **List the moments** this page really has, from its content and tasks: something is picked
   from a list, a list changes order, a task ends, a passage deserves slow reading, the mood turns.
2. **Match each moment** to a row below. No row, or no answer to "what would be lost without
   it?" means no motion there. This is a menu, not a quota; most sections stay still.
3. **Give the page one signature**: the movement a visitor would describe afterwards, tied to
   this subject. Everything else is a quiet base layer (state changes, focus, menus) with
   the same few tokens. Two loud pieces on adjoining screens cancel each other.
4. **Say why in one line** in DESIGN.md or the report: `moment → piece → what it tells`. If the
   line would fit any product, choose again.
5. **Tune it to the material.** Heavy things move with `heavy`, light things with `snap`; direction
   follows the layout and the reading order. The defaults are a start, not a house style, and the gallery's
   look is not a style to copy.

## By moment

| Moment | Piece | It tells | Not when |
|---|---|---|---|
| A thing in a list opens as its own view | `morph()` with the same picture in `from` and `to` | it is the same thing | the two views share no object; use a plain cut or short cross-fade |
| A button or card opens a small task | `expandDialog()` | where the window came from and returns to | an error or a warning: appear at once |
| Filter, sort, grid to list | `rearrange()` | which items stayed, where they went | hundreds of items; animate the visible ones only |
| A task just finished and there is a useful next thing | `underlay()` | it was there all along; the result stays | the next thing is required: put it in the flow |
| Picking through a row by feel | `dragRow()` | weight, speed, the end of the row | reading in order matters: a plain list |
| Four to six items compared one at a time | `focusRows()` | detail and neighbours together | names alone are enough |
| Related things sit apart (map and list, legend and chart) | `linkedGroups()` | what belongs together | one group |
| Pictures carry the page and labels would clutter | `contextCursor()` | the name, the action | touch, or the label is needed to choose: print it |
| A word in a text has a picture | `inlinePreview()` | what it looks like, without leaving the sentence | the picture is essential: place it |
| One large sentence opens a page or chapter | `lineMask()` | its rhythm, line by line | body text; more than once or twice a page |
| One passage deserves slow reading | `readingHighlight()` | how far you have read | instructions, prices, anything scanned |
| One picture is the event of its section | `offsetMask()` | an opening, with the frame's colour as accent | grids of pictures |
| A tall picture inside a calm layout | `frameParallax()` | depth, a window | text or controls inside the frame |
| Steps or chapters that build on each other | `deck()` | the earlier ones are still underneath | sections taller than the screen: the end is never seen |
| The mood turns (before/after, day/night) | `seam()` | the change itself | twice on a page |
| One word is the door to the next scene | `pivotZoom()` | the next scene is inside this word | the word has no thick stroke for the pivot |
| A press takes time or can fail | `stateButton()` | working, done, failed, in the same place | the result appears elsewhere at once |
| A number changes by the visitor's action | `rollText()` | up or down | values that update by themselves often |
| One primary action, wide pointer screens | `magnetic()` | this is the one | several buttons in view |
| Long reading with a persistent bar | `scrollNav()` | it makes room and comes back | short pages |

Building blocks for a piece of your own: `scrub()` (scroll position is the progress),
`onceVisible()` (scroll only starts it), `spring()` (a value that can be redirected and keeps
its speed), `springEasing()` (the same spring as a CSS easing), `reduced()`, `finePointer()`.

## Easing and duration

Choose by what the thing does, not by taste. One curve on everything is the first sign of none chosen.

| Role | Token | Use |
|---|---|---|
| Answers the visitor and settles | `--ease-arrive`, sharper `--ease-arrive-sharp` | menus, panels, reveals; the default |
| Visible the whole way from A to B | `--ease-travel`, scene change `--ease-travel-dramatic` | shared elements, wipes |
| Goes away | `--ease-leave` | closing; about two thirds of the time it took to arrive |
| Small light thing lands | `--ease-pop` | a badge, a tick; never text blocks or screens |
| Can be grabbed, thrown or changed midway | `SPRINGS`: `snap`, `settle`, `heavy`, `play` | drag, reorder, follow; `play` bounces visibly |
| Follows scroll or a finger | linear, no duration | easing here feels like lag |
| Colour and opacity only | linear, `--dur-state` | |

| Duration token | ms | For |
|---|---|---|
| `--dur-press` | 100 | the answer to a press |
| `--dur-state` | 180 | hover, colour, small swaps |
| `--dur-panel` | 320 | menus, previews, bars |
| `--dur-scene` | 560 | shared elements, dialogs |
| `--dur-show` | 900 | an entrance seen once; never between a press and its result |

Larger and farther takes longer; what is used many times a day is short or has none. In a group,
start 40-80 ms apart and finish the whole group within about 600 ms after the first.

## Signs of generated motion

- The same fade-and-rise on every section, or content that stays invisible until it plays.
- Cards that lift, grow and gain a shadow on hover without anything to tell.
- A decorative cursor, floating shapes, endless marquees or a counter running up from zero.
- Scroll taken over: smoothed wheel, locked sections, a scene that needs many screens to pass.
- Several pieces from the table used because they were available.
- Opening and closing at the same speed; bounce on serious or large things.

## What every piece keeps

- A new input wins at once and starts from what is on screen. `rearrange()`, `spring()` and the
  drags do this. `morph()` does not take pointer input while it runs (under 0.6 s); keep it short.
- The keyboard and touch reach the same result: `dragRow()` needs previous/next buttons, `underlay()` a button
  as its handle, `focusRows()` a button or link per row; `contextCursor()` and `magnetic()` only add to a control
  that already works, so on touch print the name.
- Reduced motion gets the final readable state, not a slower version. The functions do this; own code calls
  `reduced()`.
- Without script the content is visible: hide things from script, never in the stylesheet.
- Move `transform`, `opacity` and `clip-path`. `focusRows()` and `stateButton()` change layout on purpose; keep them small.
- `morph()` needs same-document View Transitions (Chrome 111, Safari 18, Firefox 144; its classes 125, 18.2, 144).
  Elsewhere the change happens without motion. `seam()` and `pivotZoom()` take about 1.2 extra screens of scroll each.
- `lineMask()` and `readingHighlight()` accept plain text only and leave an element with inner tags as it is.

Then watch it: `scripts/filmstrip.mjs`, or hold it half way and look. The middle is where stretched
text, gaps and jumps show; a correct end state proves nothing about it.

## Heavier directions, not included

They need WebGL, sound or real physics and belong to a page whose subject asks for the material.
Open the original first; the description alone leads to an imitation.

| Material | Fits | Original |
|---|---|---|
| Cloth surface under a carousel | textiles, print | https://tympanus.net/Demos/ClothCarousel/ |
| Ink spreading into a picture | ink, liquids, film | https://tympanus.net/Demos/InkShader/ |
| Breaking glass between slides | one dramatic break | https://tympanus.net/Demos/BreakingGlassTransitions/ |
| Pointer bends a picture like water | one lead image | https://tympanus.net/Development/FlowmapDeformation/ |
| One 3D scene stays while pages change | a product or a place | https://page-transitions-webflow-gsap-threejs.webflow.io/ |
| Letters move with scroll | a type-led page | https://tympanus.net/Demos/DoNotScroll/ |
| Layers pass by in depth | a journey, an archive | https://tympanus.net/Demos/DepthScrollEffects/ |

## Sources

The code is written for this library; nothing is copied from the pages below. Ideas to look at:
[underlay](https://toss.tech/article/deadend),
[expanding image](https://simple-vt-demos.jakearchibald.com/6-expanding-image/),
[seams](https://tympanus.net/Demos/SeamTransitions/),
[sticky pile, pivot word](https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/),
[reading highlight](https://tympanus.net/Development/OnScrollTextHighlight/),
[inline preview](https://tympanus.net/Demos/InlineHoverReveals/),
[layout morphs, linked groups](https://tympanus.net/codrops/2026/09/18/kononenko-architectural-bureau/),
[focus rows](https://tympanus.net/codrops/2026/10/20/maria-vasilyeva-portfolio/),
[offset mask](https://tympanus.net/codrops/2026/09/23/bleibtgleich26-a-180-turn-from-brutalism-to-minimalism/),
[magnetic button](https://blog.olivierlarose.com/tutorials/magnetic-button).
The Codrops pages refuse automated reading, so an agent may have to say it could not inspect them.
Easing families: [easings.net](https://easings.net). A second scale to compare with, Material 3:
50-200 short, 250-400 medium, 450-600 long.
