# BowTie Diagram Viewer — Developer Documentation

---

## Table of Contents

1. [Big Picture Overview](#1-big-picture-overview)
2. [Mental Model of the System](#2-mental-model-of-the-system)
3. [Project Architecture](#3-project-architecture)
4. [Core Logic Explained Step-by-Step](#4-core-logic-explained-step-by-step)
5. [Layout System Deep Dive](#5-layout-system-deep-dive)
6. [Key Functions (With Code Examples)](#6-key-functions-with-code-examples)
7. [Common Pitfalls](#7-common-pitfalls)
8. [How to Add New Features](#8-how-to-add-new-features)
9. [Debugging Guide](#9-debugging-guide)
10. [Summary + Key Takeaways](#10-summary--key-takeaways)

---

## 1. Big Picture Overview

### What Does This Application Do?

This is an interactive **bowtie diagram viewer** built with React and TypeScript. It renders a risk-analysis diagram that aviation safety professionals use to visualize how threats lead to a hazardous event, and what consequences follow from that event.

Think of it like a visual map of "what could go wrong, and what stops it from going wrong."

### What Is a Bowtie Diagram?

A bowtie diagram gets its name from its shape — it looks like a bowtie (or bow tie knot) when drawn:

```
                          ┌─────────────┐
   THREATS                │  TOP EVENT  │               CONSEQUENCES
                          │ (the thing  │
  ┌──────────┐    ┌───┐  │  we want to │  ┌───┐    ┌──────────────┐
  │ Threat 1 │────│ B │──│   prevent)  │──│ B │────│ Consequence 1│
  └──────────┘    └───┘  │             │  └───┘    └──────────────┘
  ┌──────────┐    ┌───┐  │             │  ┌───┐    ┌──────────────┐
  │ Threat 2 │────│ B │──│             │──│ B │────│ Consequence 2│
  └──────────┘    └───┘  └─────────────┘  └───┘    └──────────────┘

                 B = Barrier (control measure)
```

### The Three Zones

| Zone | Side | Purpose |
|------|------|---------|
| **Threats** | Left side | Things that could *cause* the hazardous event (e.g., "Poor visibility", "Pilot error") |
| **Top Event** | Center | The specific unwanted event (e.g., "Take off during runway incursion") |
| **Consequences** | Right side | What happens *if* the event occurs (e.g., "Collision between aircraft", "Injuries") |

Between each threat/consequence and the top event, there are **barriers** (also called "controls") — these are the safety measures that prevent the threat from becoming the event, or that mitigate the consequences after the event.

### In This Specific App

The top event is: **"Take off during runway incursion"**

- **Left side**: 6 threats (e.g., poor visibility, wildlife in path, pilot error), each with 3-8 control barriers
- **Center**: The top event node + a hazard node ("AV-H.01 Aircraft take off") above it
- **Right side**: 3 consequences (collision, blunt impact, injuries/fatalities), each with 3-4 control barriers

---

## 2. Mental Model of the System

### How Data Flows Through the App

Here's the simplest way to think about it:

```
User Action (click expand button, toggle collapse, zoom)
        │
        ▼
State Update (React useState in BowtiesContent or Diagrams)
        │
        ▼
useEffect Reacts (recalculates which nodes are visible)
        │
        ▼
DOM Updates (CSS display/opacity/transform on each node and link)
        │
        ▼
Visual Result (diagram shows/hides nodes smoothly)
```

There is **no virtual layout engine** here. The positions of all nodes are **hardcoded** in the JSX via CSS `transform: translate(Xpx, Ypx)`. The application doesn't calculate where nodes go — it only decides **which nodes to show or hide** and manages smooth transitions.

### Nodes, Edges, and State

**Nodes** are HTML `<div>` elements positioned absolutely on a 2570x896px canvas using CSS transforms. Each node has:
- A **key** (a unique string like `"Pilot error@@translate(640px,646px)"`)
- A **type** (`topevent`, `hazard`, `threat`, `consequence`, or `bowtiecontrol`)
- **Ports** — small clickable buttons on the node that trigger collapse/expand

**Edges** (called "links") are SVG `<path>` elements drawn in an SVG layer that sits behind the HTML nodes. Each link connects two nodes.

**State** is kept simple — just React `useState` hooks. There's no Redux, no Context API, no state management library.

### Visible Nodes vs. Collapsed Nodes

This is the most important concept in the app:

- **Visible nodes**: Nodes currently shown on screen. Determined by the current **expansion level** (1-6) minus any nodes the user has manually **collapsed**.
- **Collapsed nodes**: Nodes hidden because the user clicked a collapse button. They aren't removed from the DOM — they're moved to a "stacking point" near the top event with near-zero opacity (`0.00001`), making them invisible but keeping them in the DOM for smooth re-expansion.

**Why not just `display: none`?**

Because if nodes are completely removed from the DOM flow, you lose their size information, and re-adding them can cause layout flicker. By keeping them in the DOM at near-zero opacity and repositioning them to a stacking anchor, the transition back to visible is smooth.

---

## 3. Project Architecture

### Folder Structure

```
bowtie-redesign-2/
├── src/
│   ├── main.tsx                          # Entry point — mounts React to the DOM
│   ├── App.tsx                           # Root component — just renders BowtiesPage
│   ├── pages/
│   │   └── BowtiesPage.tsx               # Page wrapper — composes Layout + BowtiesContent
│   ├── components/
│   │   └── Layout/
│   │       ├── Layout.tsx                # Shell layout (Navbar, Sidebar, content slot, Footer)
│   │       ├── Navbar.tsx                # Top nav bar with breadcrumbs
│   │       ├── Sidebar.tsx               # Left sidebar with logo and nav icons
│   │       └── Footer.tsx                # Bottom footer
│   ├── Bowties/
│   │   ├── BowtiesContent.tsx            # ** STATE HUB ** — manages all top-level state
│   │   ├── BowtiesTable.tsx              # Thin wrapper that composes Trees + Diagrams
│   │   ├── Filters.tsx                   # Toolbar — expansion buttons, zoom, profiles, etc.
│   │   └── TreesAndDiagrams/
│   │       ├── Trees.tsx                 # Left sidebar tree view (static display)
│   │       └── Diagrams.tsx              # ** BRAIN ** — all collapse/expand/visibility logic
│   ├── hooks/
│   │   └── useZoomPan.ts                 # Custom hook for zoom and pan interactions
│   └── styles/
│       └── bowties.css                   # Bootstrap 3 + icon styles
├── package.json
├── vite.config.ts                        # Vite bundler config
└── tsconfig.json                         # TypeScript config
```

### Component Hierarchy

```
App
└── BowtiesPage
    └── Layout
        ├── Navbar
        ├── Sidebar
        ├── BowtiesContent          ← State hub (expansion level, profile, zoom, etc.)
        │   ├── Filters             ← Toolbar UI (buttons trigger callbacks)
        │   └── BowtiesTable        ← Thin composition wrapper
        │       ├── Trees           ← Left panel tree view
        │       └── Diagrams        ← Core diagram rendering + collapse logic
        └── Footer
```

### Key Components and Their Responsibilities

| Component | Role | Analogy |
|-----------|------|---------|
| `BowtiesContent` | Manages state, passes props down. Owns zoom/pan hook, expansion level, profile selection, fullscreen, image export. | The "manager" — doesn't do the work, but coordinates everyone |
| `Filters` | Pure UI toolbar. Renders buttons and dropdowns. Calls callbacks passed as props. | The "remote control" — sends commands but has no logic |
| `BowtiesTable` | Just composes `Trees` and `Diagrams` side by side. | A "shelf" — holds things in place |
| `Trees` | Renders a static sidebar tree (search box, list). Visibility controlled by `isVisible` prop. | An "index page" |
| `Diagrams` | **The engine.** Scans the DOM to build metadata, calculates visibility, manages collapse state, updates CSS on every node and link. | The "brain" of the whole operation |
| `useZoomPan` | Custom hook that provides zoom (scroll + buttons) and pan (click-drag) functionality. Returns refs, scale, position, and a CSS transform style. | A "camera controller" |

### State Management Approach

The app uses **plain React hooks** — no external state management:

- **`BowtiesContent`** holds: `expansionLevel`, `isTreeVisible`, `selectedProfile`, `isFullscreen`
- **`Diagrams`** holds: `collapseState` (which branches are collapsed + at what level)
- **`useZoomPan`** holds: `scale`, `position`, `isDraggingState`

State flows **downward** via props. User interactions trigger **callbacks** passed as props that update state upstream.

---

## 4. Core Logic Explained Step-by-Step

### How Collapsing/Expanding Nodes Works

**Step 1: User clicks a collapse port**

Every threat, consequence, and the top event node has small clickable "port" buttons. When clicked, they trigger `setCollapseState`.

**Step 2: The collapse state updates**

```typescript
collapseState = {
  branches: ["Pilot error@@translate(640px,646px)"],  // array of collapsed branch keys
  level: 4                                              // the expansion level when collapsed
}
```

The `branches` array holds the keys of nodes whose children should be hidden. Adding a key collapses; removing it expands. This is handled by `toggleCollapsedBranch()`:

```typescript
const toggleCollapsedBranch = (currentBranches: string[], toggleKey: string) =>
  currentBranches.includes(toggleKey)
    ? currentBranches.filter((branchKey) => branchKey !== toggleKey)  // remove = expand
    : [...currentBranches, toggleKey];                                 // add = collapse
```

**Step 3: The visibility `useEffect` fires**

The main `useEffect` in `Diagrams` runs whenever `collapseState`, `expansionLevel`, or `contentRef` changes. It:
1. Gets the base set of visible node keys for the current expansion level
2. Removes any keys that belong to collapsed branches
3. Loops through every node in the DOM and sets its CSS (display, opacity, transform, pointerEvents)
4. Loops through every link and shows/hides it based on whether its endpoints are visible

**Step 4: CSS transitions animate the change**

Nodes have `transition: transform 200ms, opacity 200ms` so the collapse/expand is visually smooth.

### How Expansion Levels Work

There are 6 levels, and they control how much detail you see:

| Level | What's Visible |
|-------|---------------|
| 1 | Only the Top Event + Hazard (2 nodes) |
| 2-3 | + All 6 threats + 3 consequences (11 nodes) |
| 4-6 | + All control barriers (full diagram, ~50+ nodes) |

**Why do levels 2 and 3 show the same nodes?** And same for 4, 5, 6? Currently, the visible node set is identical within those ranges. The difference is in the **profile** (a separate concept) — profiles control what *information* each node shows (effectiveness ratings, barrier types, accountability, etc.), not which nodes are visible.

### Why Layout Must Be Recomputed Based on Visible Nodes

When you collapse a branch, you don't just hide nodes — you also need to:

1. **Hide the links** connecting those nodes (otherwise you'd see floating lines)
2. **Draw new simplified links** from the branch owner directly to the top event (a single curved line replaces the many straight-line segments)
3. **Move collapsed nodes** to a stacking point (so they animate smoothly when re-expanded)
4. **Update port icons** (collapsed branches show an "expand" icon; expanded branches show a "collapse" icon)

All of this is recalculated every time the visibility state changes.

### How Centering Around the Root Node Works

The top event sits at a fixed position: `translate(1530px, 373px)`. The entire 2570x896 canvas is designed so that the top event is roughly centered horizontally.

When branches collapse, the `useZoomPan` hook's `zoomToFit` function can recenter the view:

```typescript
const scaleX = containerRect.width / contentWidth;
const scaleY = containerRect.height / contentHeight;
const fitScale = Math.min(scaleX, scaleY) * 0.95;  // 5% margin

// Center the scaled content in the viewport
const nextPosition = {
  x: (containerRect.width - scaledWidth) / 2,
  y: (containerRect.height - scaledHeight) / 2,
};
```

---

## 5. Layout System Deep Dive

### Understanding the Canvas

The diagram lives on a fixed **2570px x 896px** canvas. This is not dynamically sized — it's hardcoded in the SVG and HTML layer dimensions:

```
┌──────────────────────────────────────────────────────────────────────────┐
│                              2570px                                      │
│                                                                          │
│  ← Left threats + barriers    TOP EVENT    Right consequences + barriers →│
│  (x: 0 to ~1430)           (x: ~1530)      (x: ~1670 to ~2570)         │
│                                                                          │
│                              896px                                       │
└──────────────────────────────────────────────────────────────────────────┘
```

### How X/Y Positions Are Calculated

They aren't calculated at runtime — they're **embedded in the JSX**. Each node has a hardcoded CSS transform:

```html
<div class="sh sh-shape threat"
     style="transform: translate(640px, 308px)">
  Wildlife in path
</div>
```

The system reads these positions using `parseTranslate()`:

```typescript
const parseTranslate = (transform: string) => {
  const match = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(transform);
  return {
    x: match ? Number(match[1]) : 0,
    y: match ? Number(match[2]) : 0,
  };
};
```

### Left vs. Right Subtree Positioning

The canvas is split by the top event node at `x=1530`:

```
    LEFT SIDE (x < 1530)              CENTER           RIGHT SIDE (x > 1670)
    ────────────────────          ──────────────       ────────────────────
    Threats + their barriers      Top Event +         Consequences + their barriers
    Flow: left → right            Hazard              Flow: left → right
    (barriers are to the                              (barriers are to the
     RIGHT of threats)                                 LEFT of consequences)
```

**Left side**: Threats sit at the far left (x ~0-640). Their barriers extend rightward toward the top event (x ~160-1280). Links are horizontal lines connecting barrier to barrier.

**Right side**: Consequences sit at the far right (x ~2260-2420). Their barriers extend leftward toward the top event (x ~1780-2260). Links are horizontal lines.

**Curved connectors**: The top event connects to threats and consequences via **cubic Bezier curves** that fan out from a single point at the top event's port (y=448).

### Vertical Distribution Logic

Nodes are distributed vertically in rows. Each threat (and its barriers) occupies a horizontal row:

```
Row 0:  y=0    → "Poor visibility" threat + its 7 barriers
Row 1:  y=154  → "Taxiing aircraft" threat + its 8 barriers
Row 2:  y=308  → "Wildlife in path" threat + its 4 barriers
Row 3:  y=462  → "Miscommunication in ATC" threat + its 3 barriers
Row 4:  y=646  → "Pilot error" threat + its 4 barriers
Row 5:  y=786  → "Pedestrian deviation" threat + its 4 barriers
```

Similarly for consequences:
```
Row 0:  y=253  → "Collision" consequence + its 3 barriers
Row 1:  y=393  → "Blunt impact" consequence + its 4 barriers
Row 2:  y=533  → "Injuries/fatalities" consequence + its 4 barriers
```

The top event sits at `y=373` — roughly vertically centered among all the rows.

### Collapsed Node Positioning

When a branch collapses, its child nodes are moved to a **stacking anchor point** near the top event:

```
                    ┌───────────┐
 LEFT stack ←──175px│ TOP EVENT │25px──→ RIGHT stack
 (collapsed         └───────────┘       (collapsed
  threats)                               consequences)
```

```typescript
const collapseAnchorX =
  isRightSide
    ? topEventNode.position.x + topEventNode.width + 25   // right stack
    : topEventNode.position.x - 175;                       // left stack

const collapseAnchor = {
  x: collapseAnchorX,
  y: ownerNode.center.y + 26,  // slightly below the owner node's center
};
```

The Y position is based on the **owner node** (the threat or consequence that was collapsed), so collapsed nodes stack near their parent's vertical position. The opacity is set to `0.00001` (functionally invisible).

---

## 6. Key Functions (With Code Examples)

### `getBaseVisibleKeys(level)`

**What it does**: Returns the set of node keys that should be visible at a given expansion level, *before* any user-initiated collapses are applied.

**Why it exists**: This is the starting point for all visibility calculations. It answers: "At this zoom/detail level, what should the user see by default?"

```typescript
const getBaseVisibleKeys = (level: ExpansionLevel) => {
  if (level === 1) {
    return new Set([TOP_EVENT_KEY, HAZARD_KEY]);
  }

  if (level === 2 || level === 3) {
    return new Set([
      TOP_EVENT_KEY,
      HAZARD_KEY,
      ...THREAT_KEYS,
      ...CONSEQUENCE_KEYS,
    ]);
  }

  // Levels 4-6: show everything
  return new Set(ALL_NODE_KEYS);
};
```

**Walk-through**:
1. Level 1: Only 2 nodes — the top event diamond and the hazard box above it
2. Levels 2-3: Add the 6 threats on the left and 3 consequences on the right (but *not* the barrier controls between them)
3. Levels 4-6: Show all nodes including every barrier control

### `collectDiagramMeta(rootElement)`

**What it does**: Scans the DOM tree under `rootElement` and builds a metadata object describing every node and link on the diagram.

**Why it exists**: The diagram is rendered as static HTML/SVG in the JSX. To manipulate it programmatically (show/hide nodes, draw dynamic links), we need to know what's there. This function is the "scanner" that inventories the diagram.

**Walk-through**:

1. **Find all nodes**: Query `.drw-html > .sh.sh-shape` elements
2. **For each node**: Extract position (from CSS transform), dimensions (from offsetWidth/Height), type (from CSS class), label text, ports, and risk sections
3. **Generate a unique key**: Combine the label + transform string: `"Wildlife in path@@translate(640px,308px)"`
4. **Find all links**: Query `svg .link` path elements
5. **For each link**: Parse the SVG path's start/end coordinates, find the nearest node to each endpoint, determine which branch "owns" this link

```typescript
// Simplified — key generation
const getNodeKey = (element: HTMLDivElement) => {
  const label = normalizeLabel(element.querySelector(".sh-vctext")?.textContent ?? "");
  const transform = element.style.transform.replaceAll(/,\s+/g, ",");
  return `${label}@@${transform}`;
};
```

### `toggleCollapsedBranch(currentBranches, toggleKey)`

**What it does**: Adds or removes a branch key from the collapse state.

**Why it exists**: This is the toggle logic — click once to collapse, click again to expand.

```typescript
const toggleCollapsedBranch = (currentBranches: string[], toggleKey: string) =>
  currentBranches.includes(toggleKey)
    ? currentBranches.filter((branchKey) => branchKey !== toggleKey)  // expand
    : [...currentBranches, toggleKey];                                 // collapse
```

**Walk-through**:
1. Check if `toggleKey` is already in the array
2. If yes: remove it (user is expanding a previously collapsed branch)
3. If no: add it (user is collapsing a branch)

This is called inside `setCollapseState`, with an important detail:

```typescript
setCollapseState((currentState) => ({
  branches: toggleCollapsedBranch(
    currentState.level === expansionLevel ? currentState.branches : [],
    toggleKey,
  ),
  level: expansionLevel,
}));
```

Notice: if the expansion level has changed since the last collapse, the branches array **resets to empty**. This prevents stale collapse state from a different expansion level from persisting.

### The Main Visibility `useEffect`

**What it does**: This is the largest and most important piece of logic. It runs every time `collapseState`, `contentRef`, or `expansionLevel` changes, and it updates every node and link in the DOM.

**Why it exists**: This is the "rendering engine" — it translates the abstract state (which branches are collapsed, which level we're at) into concrete visual changes (CSS properties on DOM elements).

**Walk-through** (simplified):

```
Step 1: Get base visible keys for the current expansion level
Step 2: Remove keys belonging to collapsed branches
Step 3: Build a map of collapsed-node → collapsed-owner for stacking
Step 4: Determine which branch owners need simplified (direct) connections
Step 5: For each node:
         - If visible → show it (display: block, opacity: 1)
         - If collapsed-hidden → move to stacking anchor, near-zero opacity
         - If not in visible set → hide completely (display: none)
Step 6: Configure collapse/expand port buttons on each visible node
Step 7: Draw dynamic curved links from branch owners to top event
Step 8: For each original link:
         - Show if both endpoints are visible AND branch isn't simplified
         - Hide otherwise
```

### `useZoomPan` Hook

**What it does**: Provides zoom and pan functionality for the diagram canvas.

**Why it exists**: The diagram is much larger than the viewport. Users need to zoom in for detail, zoom out for overview, and pan to navigate.

**Key internals**:

```typescript
// Zoom toward cursor position (not viewport center)
const zoomAtPoint = (newScale, clientX, clientY) => {
  const ratio = newScale / prevScale;
  // Adjust position so the point under the cursor stays fixed
  const nextPosition = {
    x: pointX - ratio * (pointX - prevPosition.x),
    y: pointY - ratio * (pointY - prevPosition.y),
  };
};
```

**Why `zoomAtPoint` instead of simple zoom?** If you zoom toward the center of the viewport, the area you're looking at moves away from your cursor — it feels unnatural. By zooming toward the cursor, the area you're focused on stays under your mouse, which feels intuitive.

**Why use refs alongside state?** The drag handler runs on every mouse move — potentially 60 times per second. If we used `setState` in the move handler and also read state, we'd get stale closures. By reading from `positionRef.current`, we always get the latest value.

**Pan implementation**:
```typescript
// Mouse down: record offset between cursor and current position
dragStart.current = {
  x: e.clientX - positionRef.current.x,
  y: e.clientY - positionRef.current.y,
};

// Mouse move: compute new position from cursor minus offset
const newX = e.clientX - dragStart.current.x;
const newY = e.clientY - dragStart.current.y;
```

**Zoom to fit**:
```typescript
// Calculate scale that fits content in container (with 5% margin)
const fitScale = Math.min(scaleX, scaleY) * 0.95;
// Center the scaled content
const nextPosition = {
  x: (containerRect.width - scaledWidth) / 2,
  y: (containerRect.height - scaledHeight) / 2,
};
```

### `getBranchOwnerKey(points, nodes)`

**What it does**: Given a link's start and end points, determines which threat or consequence node "owns" this link (i.e., which branch it belongs to).

**Why it exists**: When you collapse a branch, you need to know which links belong to that branch so you can hide them.

```typescript
const getBranchOwnerKey = (points, nodes) => {
  return nodes.find((node) => {
    if (node.type !== "threat" && node.type !== "consequence") return false;

    // Check if link is in the same horizontal row as this node
    const isHorizontalRowLink =
      Math.abs(points.start.y - node.center.y) <= 8 &&
      Math.abs(points.end.y - node.center.y) <= 8;

    // Or if it's a curved link from the top event port
    const isTopEventCurve = /* similar y-tolerance check against TOP_EVENT_PORT_Y */;

    if (!isHorizontalRowLink && !isTopEventCurve) return false;

    // Left side links belong to threats, right side to consequences
    if (node.type === "threat") return Math.max(points.start.x, points.end.x) < 1530;
    return Math.min(points.start.x, points.end.x) > 1670;
  })?.key ?? null;
};
```

**Walk-through**:
1. Only threats and consequences can "own" a branch
2. Check if the link's y-coordinates match the node's center (within 8px tolerance)
3. Distinguish left/right by checking x-coordinates against the top event's position

---

## 7. Common Pitfalls

### Layout Not Updating After Collapse

**Symptom**: You click collapse but nothing changes.

**Cause**: The `collapseState.level` doesn't match `expansionLevel`. When the user changes expansion level, collapse state from the previous level is discarded:

```typescript
currentState.level === expansionLevel ? currentState.branches : []
```

If you're debugging and the collapse seems "stuck", check whether the level in `collapseState` matches the current `expansionLevel` prop.

### Hidden Nodes Still Affecting Spacing

**Symptom**: Even though a branch is collapsed, there seems to be empty space where nodes used to be.

**Cause**: Collapsed nodes are not `display: none` — they're moved to a stacking anchor with `opacity: 0.00001`. They're still in the DOM and could theoretically affect scrollable area or other layout calculations. The canvas is fixed-size (2570x896), so this shouldn't be visible in practice, but if you change the canvas to be dynamically sized, you'll need to account for this.

### Asymmetrical Rendering Issues

**Symptom**: Collapsing a threat branch looks fine, but collapsing a consequence branch looks off (or vice versa).

**Cause**: Left and right branches use different X-offset constants:

```typescript
LEFT_COLLAPSED_STACK_X_OFFSET = 175;   // threats collapse 175px left of top event
RIGHT_COLLAPSED_STACK_X_OFFSET = 25;   // consequences collapse 25px right of top event
```

And the dynamic link generation uses different control point offsets for threats vs. consequences:

```typescript
const firstControlX = isThreat ? start.x + 240 : start.x + 180;
const secondControlX = isThreat ? end.x - 220 : end.x - 240;
```

If you change node positions, you may need to adjust these constants.

### Performance Concerns

**Symptom**: Sluggish interaction on very large diagrams.

**Why it matters**: The main visibility `useEffect` loops through *every* node and *every* link on each state change. For the current diagram (~50 nodes, ~40 links), this is negligible. But if you scale to hundreds of nodes, consider:

- Batch DOM reads separately from DOM writes (avoid layout thrashing)
- Use `requestAnimationFrame` for updates
- Consider virtualizing nodes outside the viewport

**Zoom performance**: The wheel zoom handler already uses `requestAnimationFrame` to batch zoom events, which is good. The pan handler directly sets state on every mouse move — this works because React batches updates, but could be optimized with `requestAnimationFrame` if needed.

### Stale Collapse State After Level Change

**Symptom**: Branches that were collapsed at level 4 suddenly reappear when switching to level 5 and back.

**This is by design.** The collapse state is reset when the expansion level changes. The logic is:

```typescript
branches: currentState.level === expansionLevel ? currentState.branches : []
```

If `currentState.level` doesn't match the new `expansionLevel`, the branches array is treated as empty. This prevents nonsensical states (e.g., having barriers collapsed at level 2, where barriers don't exist).

---

## 8. How to Add New Features

### Adding a New Node Type

1. **Add the CSS class** to your node's markup in `Diagrams.tsx`:
   ```html
   <div class="sh sh-shape mynewtype" style="transform: translate(Xpx, Ypx)">
   ```

2. **Update `getNodeType()`** to recognize it:
   ```typescript
   if (element.classList.contains("mynewtype")) return "mynewtype";
   ```

3. **Update the `DiagramNodeMeta` type** to include the new type:
   ```typescript
   type: "topevent" | "hazard" | "threat" | "bowtiecontrol" | "consequence" | "mynewtype";
   ```

4. **If the node is collapsible**, add branch mappings to `THREAT_BRANCHES` or `CONSEQUENCE_BRANCHES` (or create a new mapping), and update the port configuration logic in the main `useEffect`.

5. **If the node should appear at certain expansion levels**, update `getBaseVisibleKeys()`.

### Modifying Layout Behavior

Since positions are hardcoded in JSX, "modifying layout" means:

- **Moving a node**: Change its `transform: translate(Xpx, Ypx)` in the JSX
- **Adding new nodes**: Add new `<div>` elements in the `.drw-html` layer and new `<path>` elements in the SVG layer
- **Changing collapsed stacking**: Adjust `LEFT_COLLAPSED_STACK_X_OFFSET`, `RIGHT_COLLAPSED_STACK_X_OFFSET`, and `COLLAPSED_STACK_Y_OFFSET`

**Important**: If you change a node's position, you must also:
- Update its key in `THREAT_BRANCHES` or `CONSEQUENCE_BRANCHES` (keys include the transform string)
- Update any link paths that connect to/from that node
- Check that `getBranchOwnerKey()` still correctly identifies the branch

### Extending Collapse Logic

To add a new collapse behavior (e.g., collapsing sub-groups within a branch):

1. Define the new group mapping (which parent key maps to which child keys)
2. Add a new collapse port to the parent node
3. In the main `useEffect`, add logic to remove child keys from `visibleKeys` when the parent is in `collapsedBranchSet`
4. Add the group to `collapsedBranchOwnerMap` for correct stacking behavior
5. Draw appropriate dynamic links when the group is collapsed

### Adding a New Profile

Profiles control what information each node displays (not which nodes are visible). To add one:

1. Add an entry to `PROFILE_OPTIONS` in `BowtiesContent.tsx`:
   ```typescript
   {
     value: "your-uuid-here",
     label: "10 My New Profile",
     quickLevel: 4,  // optional — sets expansion level when selected
   }
   ```

2. The profile value is stored in `selectedProfile` state but is not currently used by `Diagrams.tsx` to change rendering. If you need it to affect rendering, pass it as a prop to `Diagrams` and respond to it in the visibility `useEffect`.

---

## 9. Debugging Guide

### How to Verify Layout Correctness

1. **Inspect a node's position**: Open browser DevTools, find a `.sh-shape` element, check its `style.transform`. Compare against the key in `THREAT_BRANCHES` or `CONSEQUENCE_BRANCHES`.

2. **Verify a node is visible**: Check these CSS properties:
   - `display`: should be `block` (not `none`)
   - `opacity`: should be `1` (not `0` or `0.00001`)
   - `pointerEvents`: should be `""` (not `none`)

3. **Verify a link is visible**: Check the `<path>` element's `display` and `opacity`.

### What to Log

Add these `console.log` statements to the main `useEffect` in `Diagrams.tsx` for debugging:

```typescript
// After computing visibleKeys:
console.log("Visible nodes:", [...visibleKeys]);
console.log("Collapsed branches:", [...collapsedBranchSet]);

// Inside the node loop:
console.log(`Node: ${node.key}, visible: ${isVisible}, collapsed-hidden: ${isCollapsedHiddenNode}`);

// Inside the link loop:
console.log(`Link: ${link.fromKey} → ${link.toKey}, branch: ${link.branchOwnerKey}, visible: ${isVisible}`);
```

### How to Trace Rendering Issues

**If a node should be visible but isn't:**
1. Check if its key is in the return value of `getBaseVisibleKeys(currentLevel)`
2. Check if its key is being removed by collapse logic
3. Check the node's DOM element directly in DevTools for CSS overrides

**If a link is visible but shouldn't be:**
1. Check `link.fromKey` and `link.toKey` — are both in the visible set?
2. Check `link.branchOwnerKey` — is the branch owner in `simplifiedOwnerKeySet`?
3. The link visibility condition is:
   ```
   visible = (both endpoints visible) AND (branch owner is NOT simplified)
   ```

**If dynamic links (curved connections) look wrong:**
1. Check `simplifiedOwnerKeySet` — it should contain exactly the nodes that need direct-to-top-event curves
2. Check the control point calculations — the Bezier control points determine the curve shape:
   ```
   Threats:       firstControlX = startX + 240, secondControlX = endX - 220
   Consequences:  firstControlX = startX + 180, secondControlX = endX - 240
   ```
3. Open the SVG in DevTools and inspect the `<g>` element referenced by `dynamicLinksRef`

**If zoom/pan feels wrong:**
1. Check that `containerRef` points to the correct outer div (`#diagramdiv`) and `contentRef` points to the `.drw-surface` div
2. Verify `transformStyle` is being applied to the content div
3. Check `MIN_SCALE` (0.25) and `MAX_SCALE` (2.5) — you might be hitting limits
4. For wheel zoom, verify the browser is sending `ctrlKey` with wheel events

---

## 10. Summary + Key Takeaways

### The Five Things to Remember

1. **Positions are hardcoded, visibility is dynamic.** The app doesn't calculate layout — it decides what to show and what to hide. All node positions are baked into the JSX transforms.

2. **Everything flows from two pieces of state:** `expansionLevel` (how much detail) and `collapseState.branches` (which branches the user manually collapsed). The entire visual state of the diagram derives from these.

3. **`collectDiagramMeta()` is the bridge between DOM and logic.** It scans the rendered HTML/SVG and builds a structured metadata object that the rest of the code operates on. If nodes change in the markup, this function needs to correctly parse them.

4. **Collapsed nodes aren't removed — they're relocated.** They move to a stacking point near the top event with near-zero opacity. This enables smooth transitions and preserves DOM state.

5. **The `Diagrams` component is the brain.** Almost all the interesting logic lives in a single large `useEffect` in `Diagrams.tsx`. If something looks wrong, start there.

### Quick Reference: Key Constants

| Constant | Value | Purpose |
|----------|-------|---------|
| Canvas size | 2570 x 896px | Fixed diagram dimensions |
| Top Event position | (1530, 373) | Center node position |
| `CONNECTOR_Y_TOLERANCE` | 8px | How close a link's Y must be to a node's center Y to "belong" to that branch |
| `COLLAPSED_NODE_OPACITY` | 0.00001 | Near-invisible but still in DOM |
| `LEFT_COLLAPSED_STACK_X_OFFSET` | 175px | Where left-side collapsed nodes stack |
| `RIGHT_COLLAPSED_STACK_X_OFFSET` | 25px | Where right-side collapsed nodes stack |
| `COLLAPSED_STACK_Y_OFFSET` | 26px | Vertical offset from owner's center for collapsed stack |
| Default expansion level | 4 | Initial detail level |
| Default zoom scale | 0.347276 | Initial zoom to fit diagram in viewport |
| Zoom range | 0.25 - 2.5 | Min/max zoom scale |

### Architecture Decision Rationale

| Decision | Why |
|----------|-----|
| Hardcoded positions instead of layout algorithm | The diagram structure is known and fixed — a layout algorithm would add complexity for no benefit |
| Direct DOM manipulation in useEffect instead of React state per node | Performance — updating 50+ pieces of React state per collapse would cause many re-renders; direct CSS manipulation is a single synchronous batch |
| Near-zero opacity instead of display:none for collapsed nodes | Enables smooth CSS transitions when re-expanding and preserves element dimensions |
| Node keys include transform string | Guarantees uniqueness even when two nodes have the same label (e.g., "Rejected Take Off (RTO)" appears in multiple rows at different positions) |
| Collapse state resets on level change | Prevents invalid states where collapse references nodes that don't exist at the new level |
| useRef for drag state in useZoomPan | Avoids stale closures in rapid-fire mouse move events — refs always reflect the latest value |
