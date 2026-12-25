# Effect catalog (효과 도감)

A dictionary to pick from when interactions, screen changes or easing are decided or built. Find the
moment, take the piece, copy only its code. In a project with its own motion code, build the same
behaviour with that. (JOENESS's `Library/` is something else: a project's research notes.)

| Group | What it covers | Code | Specimen page (serve the folder) |
|---|---|---|---|
| Main interaction 메인 인터랙션 | the page itself: reading, choosing, pointer | [motion.js](../assets/motion/motion.js), [motion.css](../assets/motion/motion.css) | [gallery.html](../assets/motion/gallery.html) |
| | scenes: a showpiece the visitor drives | [scenes.js](../assets/motion/scenes.js), [scenes.css](../assets/motion/scenes.css) | [gallery-scenes.html](../assets/motion/gallery-scenes.html) |
| Asset interaction 에셋 인터랙션 | icons and ordinary controls | [icons.js](../assets/motion/icons.js), [icons.css](../assets/motion/icons.css), [components.js](../assets/motion/components.js), [components.css](../assets/motion/components.css) | [gallery-parts.html](../assets/motion/gallery-parts.html) |
| Screen change 화면 전환 | one screen gives way to the next | [transitions.js](../assets/motion/transitions.js), [transitions.css](../assets/motion/transitions.css) | [gallery-transitions.html](../assets/motion/gallery-transitions.html) |

Every group needs `motion.js` and the tokens in `motion.css`. No other dependencies.

**Choosing.** Go through all three groups, not only the first that comes to mind. Asset pieces are the quiet base: use
them wherever that control exists. Decide every screen change (below). From the scenes and the pieces marked ★ take
at most one for a page, tied to its subject. No moment, no motion: this is a menu, not a quota. The specimen pages
show behaviour, not a look to copy.

## Main interaction: the page

| Moment | Piece | Not when |
|---|---|---|
| Filter, sort, grid to list | `rearrange()` | hundreds of items |
| A task ended and there is a next thing | `underlay()` | the next thing is required |
| Picking through a row by feel | `dragRow()` | order matters |
| Four to six items compared | `focusRows()` | names are enough |
| Related things sit apart | `linkedGroups()` | one group |
| Pictures carry the page | `contextCursor()` | touch: print the name |
| A word in a text has a picture | `inlinePreview()` | the picture is essential |
| One large sentence opens a chapter | `lineMask()` | body text |
| One passage deserves slow reading | `readingHighlight()` | anything scanned |
| One picture is the event of its section ★ | `offsetMask()` | grids of pictures |
| A tall picture in a calm layout | `frameParallax()` | text inside the frame |
| Steps that build on each other ★ | `deck()` | sections taller than the screen |
| The mood turns ★ | `seam()` | twice on a page |
| One word is the door to the next scene ★ | `pivotZoom()` | no thick stroke to enter |
| One primary action, mouse only | `magnetic()` | several buttons in view |
| Long reading under a bar | `scrollNav()` | short pages |
| A number changes by the visitor's act | `rollText()` | it updates by itself |

## Main interaction: scenes ★

| Subject | Piece | The visitor | Not when |
|---|---|---|---|
| One place through a day, a season, a process | `timeScene()` | scrolls the clock, both ways | there is no single place |
| A few small things worth a close look | `lensSwap()` | sends one up into the glass | they differ only in words |
| A name with round letters or parts | `wheelSign()` | pushes the sign and it rolls | nothing round: do not force it |
| Work that has an order | `scrubDemo()` | drags the work; the view goes where it happens | the steps look alike |
| Two states of the same frame | `compareWipe()` | holds the edge | the frames do not line up |
| A journey or a distance | `ridePath()` | moves along by scrolling | the stops have no order |
| Choosing a date, issue or channel | `tuner()` | turns until the words clear | more than about twelve, or the word is needed at once |

`[data-at="0.2 0.5"]` inside `timeScene()` and `scrubDemo()` gives a part its own `--k` from 0 to 1; CSS decides
what it means (opacity, a drawn line, a place).

## Asset interaction: icons

An icon moves once, when something happens. Only the "going on" group loops, and only while it is on.

| It says | Icons |
|---|---|
| The state changed | `pop` 톡 튀기 (like) · `fill` 차오르기 (rating, save) · `burst` 터지기 (a rare celebration) · `morph` 모양 바꾸기 (menu to close) · `draw` 그려지기 (done) · `toggle` 밀어 켜기 (on, off) · `flip` 뒤집기 (card sides) · `rotate-swap` 돌며 바뀌기 (light, dark) · `slash` 사선 긋기 (mute, hide) |
| It is going on | `spin` 돌기 (refresh) · `pulse` 퍼지기 (recording, live) · `typing` 점 세 개 (someone is writing) · `equalizer` 막대 춤 (playing) · `progress` 차오르는 고리 (download) |
| Sent, received, arrived | `fly-out` 날아가기 (send) · `bounce` 내려앉기 (download starts) · `drop-in` 떨어져 꽂히기 (a place is set) |
| Look here, one per screen | `shake` 흔들기 (something new came) · `nudge` 슬쩍 밀기 (a link onward) · `scroll-cue` 아래로 안내 (end of the first screen) · `heartbeat` 두근거리기 (streak) · `blink` 깜빡이기 (preview) · `squash-stretch` 눌렸다 펴지기 (gift) |

`iconButton()` wires a button; `setIcon()` turns a state or activity on and off; `playIcon()` plays an event;
`iconProgress()` takes 0 to 1. `DRAWINGS` holds the drawings and `ICON_KIND` what each waits for. With another
icon set, give its parts the same `data-p` names. A changing number is `rollText()`.

## Asset interaction: controls

| Control | Piece | What moves | Not when |
|---|---|---|---|
| Button 눌림 | `.jc-press` | gives at once, returns slower | plain text links |
| Switch 스위치 | `.jc-switch` | the knob leans, then goes | the change needs a save button: checkbox |
| Checkbox, radio 체크 | `.jc-check` | the box fills, the tick is written | |
| Tabs 탭 | `tabs()` | the mark's front edge leads, its tail follows | |
| Accordion 접고 펴기 | `accordion()` | opens to its content, closes faster | the text must be seen: print it |
| Menu 메뉴 | `menu()` | grows from its button | two or three choices: show them |
| Tooltip 말풍선 | `tooltips()` | the first waits, neighbours at once | touch, or the only place it is said |
| Bottom sheet 올라오는 창 | `sheet()` | follows the finger, closes on a throw | long forms |
| Toast 알림 | `toaster()` | a new one lifts the others | errors that need an action |
| Field 입력칸 | `field()` | the line grows from the press; one nudge on error | while typing |
| Waiting 기다림 | `loadInto()` | no placeholder for a quick answer, no jump at the swap | |
| List change 넣고 빼기 | `addItem()`, `removeItem()` | room opens, neighbours close up | bulk changes: `rearrange()` |
| Button with a result | `stateButton()` | working, done, failed in one place | the result shows elsewhere at once |

## Screen change

Write down where one screen becomes another (list to detail, step to step, tab, theme, menu, finish) and decide each
one with the rest of the design. An instant cut is a real answer, and the usual one for work repeated all day; a
change nobody decided is not. Similar changes get the same effect, and going back plays it backwards.

| What the change means | Effect | Not when |
|---|---|---|
| A break: one thing ends, another begins | `fade` 페이드 | steps of one task |
| Same place, only the content differs | `dissolve` 디졸브 | large text over large text |
| A layer comes over and will leave again | `slide` 슬라이드 | equal steps in a row |
| Next step, previous step | `push` 푸시 | screens without an order |
| Going into something, coming out | `zoom` 줌 | neighbours |
| Before and after, one side against the other | `wipe` 와이프 | ordinary moves |
| A new mood spreads from the press (theme, start) | `reveal` 원형 리빌 | nothing was pressed |
| Two sides of one thing | `flip` 플립 | unrelated screens, long text |
| A few neighbours turned like a block | `cube` 큐브 | more than about six, reading |
| The thing chosen stays in view | `morph()` 공유 요소 | the screens share no object |
| A choice made without leaving | `sheet()` 바텀 시트 (controls) | long forms |
| A button, card or bar becomes the window | `expandDialog()` 모프 | an error or warning |

`changeScreen('push', change, { stage, back, at })` plays the first nine; `SCREEN_CHANGES` lists them. `stage` is the part
that is the screen (all of the page if left out), `back: true` returns, `at` is where `reveal` opens. `--jt-ground`
colours what shows behind `fade`, `zoom`, `flip` and `cube`. Focus, title, address and scroll belong to `change`.
`flip`, `cube` and `zoom` move everything in view: keep them for few, meaningful changes. A stage lets the rest of the page be
pressed meanwhile; a whole-page change takes no press until it ends.

## Easing and duration

| What it does | Easing |
|---|---|
| Answers and settles (default) | `--ease-arrive`, sharper `--ease-arrive-sharp` |
| Seen all the way from A to B | `--ease-travel`, scene change `--ease-travel-dramatic` |
| Goes away, in about two thirds of the time it came | `--ease-leave` |
| Small light thing lands, never text or screens | `--ease-pop` |
| Can be grabbed, thrown, changed midway | `SPRINGS`: `snap`, `settle`, `heavy`, `play` |
| Follows scroll or a finger; colour and opacity | linear |

`--dur-press` 100 ms the answer to a press · `--dur-state` 180 small swaps · `--dur-panel` 320 menus, bars ·
`--dur-scene` 560 shared objects · `--dur-show` 900 an entrance seen once. Farther and larger takes longer; what is
used many times a day is short. In a group start 40-80 ms apart and finish within about 600 ms.

Parts for your own piece: `scrub()`, `onceVisible()`, `spring()`, `springEasing()`, `dragging()`, `resist()`,
`clamp()`, `css()`, `ms()`, `reduced()`, `finePointer()`.

## Check

- **Generated look:** the same fade-and-rise on every section, cards growing on hover, icons that never stop, a
  counter from zero, scroll taken over, bounce on serious things, pieces used because they were there.
- A new input wins at once and starts from what is on screen. Keyboard and touch reach the same result: `dragRow()`
  needs previous/next buttons, `underlay()` and `sheet()` a button as handle. Reduced motion gets the end state.
- Without script the content is visible: hide from script, never in the stylesheet.
- `lineMask()`, `readingHighlight()` and `tuner()` take plain text only.
- Browsers: `morph()` and `changeScreen()` need View Transitions (Chrome 111, Safari 18, Firefox 144; classes 125, 18.2, 144), else a plain
  cut. `menu()` and `tooltips()` need popover (Chrome 114, Safari 17, Firefox 125). The tab mark jumps where
  `@property` is missing.
- A picture drawn live (canvas, WebGL) stays as clean while it moves as at rest: carry the last frame over, do not only
  shrink it. `filmstrip.mjs` may not read the canvas; save frames from the canvas itself, at the lowest quality step too.
- Look at the middle, held half way or with `scripts/filmstrip.mjs`: stretched text, gaps and jumps show only there.

## Sources

The code is written for this catalog; nothing is copied. Heavier materials (cloth, ink, glass, fluid, 3D) are not
included: open [cloth](https://tympanus.net/Demos/ClothCarousel/), [ink](https://tympanus.net/Demos/InkShader/),
[glass](https://tympanus.net/Demos/BreakingGlassTransitions/), [water](https://tympanus.net/Development/FlowmapDeformation/)
or [depth](https://tympanus.net/Demos/DepthScrollEffects/) first when a subject asks for one.
Ideas: [icon names](https://www.instagram.com/reel/DguC-nfBOdt/),
[symbol meanings](https://developer.apple.com/videos/play/wwdc2024/10188/),
[underlay](https://toss.tech/article/deadend), [expanding image](https://simple-vt-demos.jakearchibald.com/6-expanding-image/),
[seams](https://tympanus.net/Demos/SeamTransitions/), [reading highlight](https://tympanus.net/Development/OnScrollTextHighlight/),
[inline preview](https://tympanus.net/Demos/InlineHoverReveals/), [magnetic button](https://blog.olivierlarose.com/tutorials/magnetic-button),
[linked groups](https://tympanus.net/codrops/2026/09/18/kononenko-architectural-bureau/),
[focus rows](https://tympanus.net/codrops/2026/10/20/maria-vasilyeva-portfolio/).
Values to compare: [easings.net](https://easings.net), [Carbon](https://carbondesignsystem.com/elements/motion/overview/),
[Atlassian](https://atlassian.design/foundations/motion).
