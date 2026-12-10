---
name: S Vishwa
description: A person as a structure in balance; every fact is a node held in tension by real work.
colors:
  tension-red: "#d62828"
  red-ink: "#ae1f1f"
  carbon-ink: "#0d0d0f"
  graphite: "#2a2a2c"
  concrete-ground: "#e7e5e1"
  paper: "#f2f1ed"
  muted-slate: "#57554f"
  hairline: "#b8b4ab"
  slack-ash: "#a3a19c"
typography:
  display:
    fontFamily: "'Saira Semi Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(3.6rem, 7.4vw, 6rem)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "0.015em"
  headline:
    fontFamily: "'Saira Semi Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.4rem, 5vw, 3.75rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.018em"
  title:
    fontFamily: "'Saira Semi Condensed', 'Arial Narrow', sans-serif"
    fontSize: "clamp(1.6rem, 2.6vw, 2.125rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.018em"
  title-sm:
    fontFamily: "'Saira Semi Condensed', 'Arial Narrow', sans-serif"
    fontSize: "1.375rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.01em"
  node:
    fontFamily: "'Saira Semi Condensed', 'Arial Narrow', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.02em"
  body:
    fontFamily: "'Archivo', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "'Archivo', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Martian Mono', ui-monospace, 'SFMono-Regular', monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    letterSpacing: "0.08em"
  data:
    fontFamily: "'Martian Mono', ui-monospace, 'SFMono-Regular', monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    fontFeature: "'tnum'"
rounded:
  none: "0px"
  chip: "2px"
  node: "50%"
spacing:
  page-pad: "clamp(20px, 4vw, 56px)"
  section: "clamp(88px, 11vw, 148px)"
  head-gap: "clamp(36px, 5vw, 56px)"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.carbon-ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px 0 20px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "#232327"
  button-frame:
    backgroundColor: "{colors.concrete-ground}"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px 0 20px"
    height: "46px"
  button-frame-hover:
    backgroundColor: "{colors.paper}"
  button-small:
    padding: "0 14px 0 16px"
    height: "38px"
  button-ghost-pressed:
    backgroundColor: "{colors.carbon-ink}"
    textColor: "{colors.paper}"
  panel-frame:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "16px"
  chip-work:
    textColor: "{colors.graphite}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
    padding: "5px 10px"
  nav-link:
    textColor: "{colors.graphite}"
    typography: "{typography.label}"
    padding: "8px 12px"
  nav-link-active:
    textColor: "{colors.red-ink}"
  top-bar:
    backgroundColor: "{colors.concrete-ground}"
    height: "64px"
  dock:
    backgroundColor: "{colors.carbon-ink}"
---

# Design System: S Vishwa

## Overview

**Creative North Star: "The Breathing Column"**

The system is a tensegrity sculpture laid out as a page. A pale concrete ground with fine grain carries matte carbon-black members, hairline leader lines, and small ringed node dots; one tension red is the only colour that acts. Facts sit at nodes, connected by thin lines to the structure that holds them, and the structure is live: it breathes on a slow cycle, it can be pulled, and it settles back with damped motion. Nothing snaps.

Density is that of an engineering drawing: generous ground, then tight, ruled lists of data set in a monospace. Type is a technical semi-condensed display face set in caps for names and headings, a readable grotesk for prose, and a monospace reserved for designations, values, dates and controls. Panels are framed, not floated: a one-pixel graphite edge with a chamfered corner, never a shadowed card. The page refuses both the dark-hero-with-floating-blob developer portfolio and the white resume page.

**Key Characteristics:**
- Pale grained concrete ground; carbon ink; one acting red.
- Hairline rules and leader lines ending in ringed node dots.
- Chamfered (cut-corner) frames for buttons and panels; no radius, no shadow.
- Uppercase semi-condensed display; monospace only for data and labels.
- One shared breath (7.5s) across the 3D column and every live indicator.

## Colors

A near-monochrome concrete-and-carbon palette in which red means load, state, or action and nothing else.

### Primary
- **Tension Red** (#d62828): the acting colour. Taut cords in the 3D column and the fallback diagram, the axis line, the cord stroke inside primary buttons, live dots, status dots, nav and row underline draws, focus rings, text selection, and range-input accent. Strokes, dots and fills only; never body text.
- **Red Ink** (#ae1f1f): the text-safe red. Node designations, readout values, commit hashes, status words, active nav, and hover colour for titles and links.

### Neutral
- **Carbon Ink** (#0d0d0f): headings, strut strokes, node-dot rings, primary button blocks, the mobile dock, pressed ghost buttons.
- **Graphite** (#2a2a2c): body text, panel frame edges, section rules, leader lines, the strong rule under list heads.
- **Concrete Ground** (#e7e5e1): page background, under an SVG fractal-noise grain at 6% opacity. Also the fill inside framed buttons.
- **Paper** (#f2f1ed): panel interiors, node-dot fills, hover fill of framed buttons, text on carbon.
- **Muted Slate** (#57554f): secondary prose, captions, dt labels, hints.
- **Hairline** (#b8b4ab): 1px dividers between rows, roles, and list items; the top bar's bottom edge; chip borders.
- **Slack Ash** (#a3a19c): slack cords, planned (unbuilt) members and hollow to-do dots. Lines and dots only; never text.

### Named Rules
**The One Acting Colour Rule.** Red appears only where something is under load, live, current, or actionable. Decoration in red is forbidden; a red element must mean something.

**The Red Ink Rule.** Text that is red uses Red Ink (#ae1f1f); Tension Red (#d62828) is for strokes, dots, fills and focus.

**The Taut/Slack Rule.** Built, active, or loaded things are drawn in carbon or red; planned, inactive, or slack things are drawn in Slack Ash, dashed where they are lines.

## Typography

**Display Font:** Saira Semi Condensed 500/600 (with Arial Narrow)
**Body Font:** Archivo 400/500 (with system-ui)
**Label/Mono Font:** Martian Mono 400/500 (with ui-monospace)

**Character:** A squared, technical, semi-condensed caps face reads as stencilled specification; Archivo keeps prose plain and legible; Martian Mono marks anything that is a reading off the structure. All three are self-hosted.

### Hierarchy
- **Display** (500, clamp(3.6rem, 7.4vw, 6rem), 0.9): the name in the hero only. The featured project title runs at clamp(3.2rem, 6vw, 5rem) with 0.85 leading.
- **Headline** (500, clamp(2.4rem, 5vw, 3.75rem), 1): section titles, followed by a graphite rule ending in a node dot.
- **Title** (500, clamp(1.6rem, 2.6vw, 2.125rem), 1): role and education titles; 1.75rem fixed for group and toolkit heads.
- **Title Small** (500, 1.375rem, 1): project row titles.
- **Node** (600, 1.0625rem, 1.05): node-label titles in the 3D stage and goal names (1rem).
- **Body** (400, 1.0625rem, 1.6): prose, capped at 64ch; the hero lede runs 1.125rem at 40ch.
- **Body Small** (400, 0.875rem, 1.5): row descriptions (0.9375rem), group notes, goal descriptions, captions (0.75rem).
- **Label** (400, 0.6875rem, 0.06em to 0.1em, uppercase): buttons (0.75rem), nav, list heads, dt labels, link labels, designations (0.625rem).
- **Data** (400, 0.8125rem, tabular numerals): readout values, dates, counts, hashes.

### Named Rules
**The Caps-Only-For-Display Rule.** Every Saira heading is uppercase with positive tracking (0.01em to 0.04em); Archivo prose is never uppercase.

**The Mono-Means-Data Rule.** Martian Mono is used only for designations, values, dates, hashes, stack names, and control labels. A sentence of prose is never set in mono.

## Layout

A 1440px max container with fluid page padding (clamp(20px, 4vw, 56px)) and a sticky 64px top bar (56px under 860px), its ground 94% opaque over a hairline bottom edge. The hero is a 5:7 split: copy left, the live column bleeding to the right edge. Sections open with large vertical spacing (clamp(88px, 11vw, 148px)) and a heading row: title, a flexible graphite rule ending in a node dot, then an optional muted aside.

Content below the hero is ruled lists rather than cards: a 2.4:9.6 label column beside a content column for project groups and roles; project rows on a three-column grid (main, 210px stack, 132px links) separated by hairlines. Internal rhythm steps through 8, 12, 16, 24 and 32px.

Breakpoints: at 1180px the featured panel drops to two columns and row stacks move under the title; at 860px everything becomes one column, the nav hides, the 3D stage moves above the copy at 62svh, the readout panel hides, and a fixed carbon dock with four icon links appears at the bottom.

## Elevation & Depth

Flat. There are no box-shadows anywhere in the interface; depth belongs to the 3D column alone, which is lit by a hemisphere light plus a warm key and a rim light. Panels separate from the ground by a 1px graphite frame and a paper interior, never by shadow or blur. The top bar is the only translucent surface.

### Named Rules
**The Frame-Not-Float Rule.** A panel is a thin-ruled frame on the ground. If it needs to stand out, it gets a paper fill and a chamfer, not a shadow.

## Shapes

Square by default (0px radius). The signature form is the chamfer: a clip-path cutting the top-right and bottom-left corners at 45 degrees, sized to the element (8px small buttons, 10px buttons, 14px readout panel, 22px featured panel). Framed variants draw the edge by clipping a carbon or graphite outer layer and an inset 1px inner layer of the same polygon. Circles are reserved for node dots (7px to 9px, ringed with a 1.4px carbon stroke on paper, or filled solid for built/active). The one rounded corner is the 2px work chip. Lines are 1px hairlines; struts are thick round-capped strokes.

## Components

### Buttons
Engineered and blunt: a chamfered block or frame in mono caps.
- **Shape:** square with 45-degree chamfers on two corners (10px; 8px small).
- **Primary:** a carbon block with paper label (0.75rem mono, 0.06em, uppercase), 46px tall, followed by a short red cord glyph (a line with two node dots). On hover the block lifts to #232327 and the cord redraws itself over 0.7s.
- **Frame (secondary):** a 1px carbon chamfered edge around a ground fill; hover fills with paper and nudges the trailing arrow 2px up-right.
- **Ghost toggle:** the small frame; pressed (`aria-pressed`) inverts to carbon with paper text. Used for Hold and Copy.
- **Focus:** 2px red outline, inset 6px so it sits inside the chamfer.

### Chips
- **Style:** 1px hairline border, 2px radius, mono 0.6875rem in graphite, 5px 10px padding. Used only to list sub-projects inside a role.

### Cards / Containers
- **Corner Style:** chamfered (14px readout, 22px featured panel).
- **Background:** paper interior inside a 1px graphite frame.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Internal Padding:** 16px (readout); clamp(32px, 4vw, 48px) (featured panel).

### Inputs / Fields
- **Pull slider:** a native range input with red accent and a mono uppercase label, inside the readout. It drives the same pull as dragging the column.

### Navigation
- **Top bar:** strut monogram and name (Saira 600, 1.25rem, uppercase) left; mono uppercase links right, 0.6875rem at 0.08em; a 1px red underline draws in from the left on hover and stays on the current section, which also turns Red Ink.
- **Mobile dock:** fixed carbon bar of four 1.5px-stroke line icons with 0.5625rem mono labels; current item lit in red.

### Ruled Rows
Project rows, roles, steps and toolkit lines are hairline-separated rows, not cards. A project row draws a 1px red cord along its bottom edge over 0.6s on hover or focus, and its title turns Red Ink. The whole row is clickable through its last link.

### Status and Live Dots
A 7px red dot marks a state: filled for done or incoming, a hollow red ring for current, a breathing dot (7.5s scale and fade) for live work. The status tag beside it is mono uppercase in Red Ink and must state a real status ("In progress", "Incoming", "Current").

### Tensegrity Column (signature)
A WebGL column of matte carbon struts (#141416 base) with brushed steel ferrules (#d2cfc8) and cords that interpolate from ash (#8f8d88) to red (#b81a1a) by relative load; the 3D values are darker than the CSS tokens to read under scene lighting. It breathes on a 7.5s sine, sways slowly in yaw, can be dragged vertically to pull (damped spring), and settles back. Leader lines from its nodes pin career facts as node labels (red-ink mono designation, Saira 600 title, muted detail). A framed readout reports height, tension, compression and mode computed from the model. Without WebGL the labels fall back to a plain list and a flat SVG drawing; with reduced motion the column holds a static pose.

## Do's and Don'ts

### Do:
- **Do** keep red for load, state and action only: cords, live and status dots, focus, active nav, underline draws.
- **Do** set red text in Red Ink (#ae1f1f), never Tension Red (#d62828).
- **Do** separate content with 1px Hairline (#b8b4ab) rules and connect labels to things with leader lines ending in ringed node dots.
- **Do** chamfer buttons and panels with the two-corner 45-degree cut; keep everything else square.
- **Do** draw planned or inactive members in Slack Ash, dashed, and built ones in carbon.
- **Do** let motion breathe and settle with the shared ease (cubic-bezier(0.16, 1, 0.3, 1)) and the 7.5s breath; under reduced motion, hold a static pose.

### Don't:
- **Don't** use box-shadows, glows, blur, or floating cards; depth belongs to the 3D column alone.
- **Don't** introduce a second accent colour or gradient fills in the interface.
- **Don't** set prose in Martian Mono, or set Archivo prose in uppercase.
- **Don't** put a mono label above a heading unless it states a real status; decorative kickers and eyebrows are not part of this system.
- **Don't** use rounded corners beyond the 2px work chip and circular node dots.
- **Don't** use Slack Ash for text.
