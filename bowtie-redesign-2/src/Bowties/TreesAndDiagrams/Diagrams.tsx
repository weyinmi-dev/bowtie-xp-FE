import React, { useEffect, useRef, useState, type RefObject } from "react";

type ExpansionLevel = 1 | 2 | 3 | 4 | 5 | 6;

interface Point {
  x: number;
  y: number;
}

interface DiagramNodeMeta {
  center: Point;
  element: HTMLDivElement;
  height: number;
  key: string;
  ports: HTMLDivElement[];
  position: Point;
  riskSections: HTMLElement[];
  type: "topevent" | "hazard" | "threat" | "bowtiecontrol" | "consequence";
  width: number;
}

interface DiagramLinkMeta {
  branchOwnerKey: string | null;
  element: SVGPathElement;
  fromKey: string | null;
  points: { end: Point; start: Point } | null;
  toKey: string | null;
}

interface DiagramMeta {
  links: DiagramLinkMeta[];
  nodes: DiagramNodeMeta[];
}

const toggleCollapsedBranch = (currentBranches: string[], toggleKey: string) =>
  currentBranches.includes(toggleKey)
    ? currentBranches.filter((branchKey) => branchKey !== toggleKey)
    : [...currentBranches, toggleKey];

const TOP_EVENT_KEY =
  "Take off during runway incursion@@translate(1530px,373px)";
const HAZARD_KEY = "AV-H.01 Aircraft take off@@translate(1530px,221px)";
const TOP_EVENT_LEFT_BRANCH_KEY = `${TOP_EVENT_KEY}::left`;
const TOP_EVENT_RIGHT_BRANCH_KEY = `${TOP_EVENT_KEY}::right`;

const THREAT_BRANCHES: Record<string, string[]> = {
  "Poor visibility / bad weather conditions@@translate(160px,0px)": [
    "Rejected Take Off (RTO)@@translate(1280px,0px)",
    "Flight crew qualification / competence@@translate(1120px,0px)",
    "Enhanced vision system (EVS)@@translate(960px,0px)",
    "Head-up display (HUD)@@translate(800px,0px)",
    "Low visibility procedures (LVP)@@translate(640px,0px)",
    "Low visibility operations — General operating rules@@translate(480px,0px)",
    "Converted meteorological visibility (CMV)@@translate(320px,0px)",
  ],
  "Taxiing aircraft / other vehicle on runway@@translate(0px,154px)": [
    "Airport Surface Detection Equipment, Model X (ASDE-X)@@translate(1280px,154px)",
    "ASDE-3 radar & Airport Movement Area Safety System (AMASS)@@translate(1120px,154px)",
    "Rejected Take Off (RTO)@@translate(960px,154px)",
    "Personnel qualification / competence@@translate(800px,154px)",
    "Appropriate maps and charts@@translate(640px,154px)",
    "Adequate ground marking and lighting@@translate(480px,154px)",
    "Holding points or ground traffic patterns@@translate(320px,154px)",
    "Guidance procedures@@translate(160px,154px)",
  ],
  "Wildlife in path@@translate(640px,308px)": [
    "Bird Protection Unit@@translate(1280px,308px)",
    "Rejected Take Off (RTO)@@translate(1120px,308px)",
    "Airport Surface Detection Equipment, Model X (ASDE-X)@@translate(960px,308px)",
    "Fencing / Long Grass@@translate(800px,308px)",
  ],
  "Miscommunication in ATC tower@@translate(800px,462px)": [
    "Standard radio procedures (ATC - Cockpit)@@translate(1280px,462px)",
    "Flight crews maintain vigilant lookout and listen out for other traffic manoeuvring on the ground.@@translate(1120px,462px)",
    "Challenge Inadequate Information from ATC@@translate(960px,462px)",
  ],
  "Pilot error@@translate(640px,646px)": [
    "Flight crew Minimum Experience Levels@@translate(1280px,646px)",
    "Health monitoring system@@translate(1120px,646px)",
    "Suitable rest periods@@translate(960px,646px)",
    "Periodical medical check@@translate(800px,646px)",
  ],
  "Pedestrian / vehicle deviation@@translate(640px,786px)": [
    "ATC monitoring movements@@translate(1280px,786px)",
    "Warning signs@@translate(1120px,786px)",
    "Gates with locks@@translate(960px,786px)",
    "Fencing@@translate(800px,786px)",
  ],
};

const CONSEQUENCE_BRANCHES: Record<string, string[]> = {
  "Collision between aircraft & other party or object@@translate(2260px,253px)":
    [
      "Runway incursion procedure@@translate(1780px,253px)",
      "Evasive manoeuvre@@translate(1940px,253px)",
      "Design standards aircraft@@translate(2100px,253px)",
    ],
  "Blunt impact to passengers / flight crew@@translate(2420px,393px)": [
    "Runway incursion procedure@@translate(1780px,393px)",
    "Evasive manoeuvre@@translate(1940px,393px)",
    "Applying first aid@@translate(2100px,393px)",
    "Wearing a seatbelt@@translate(2260px,393px)",
  ],
  "Injuries / fatalities persons in the vicinity@@translate(2420px,533px)": [
    "APCM@@translate(1780px,533px)",
    "Controlled access to runway environment@@translate(1940px,533px)",
    "Control over area around aerodrome (external)@@translate(2100px,533px)",
    "Runway end safety area / soft bed@@translate(2260px,533px)",
  ],
};

const THREAT_KEYS = Object.keys(THREAT_BRANCHES);
const CONSEQUENCE_KEYS = Object.keys(CONSEQUENCE_BRANCHES);
const ALL_LEFT_BRANCH_KEYS = [
  ...THREAT_KEYS,
  ...Object.values(THREAT_BRANCHES).flat(),
];
const ALL_RIGHT_BRANCH_KEYS = [
  ...CONSEQUENCE_KEYS,
  ...Object.values(CONSEQUENCE_BRANCHES).flat(),
];
const ALL_NODE_KEYS = [
  TOP_EVENT_KEY,
  HAZARD_KEY,
  ...ALL_LEFT_BRANCH_KEYS,
  ...ALL_RIGHT_BRANCH_KEYS,
];

const CONNECTOR_STROKE = "rgb(64,64,64)";
const CONNECTOR_Y_TOLERANCE = 8;
const COLLAPSED_NODE_OPACITY = "0.00001";
const COLLAPSED_STACK_Y_OFFSET = 26;
const LEFT_COLLAPSED_STACK_X_OFFSET = 175;
const RIGHT_COLLAPSED_STACK_X_OFFSET = 25;
const TOP_EVENT_PORT_Y = 448;

const getNodeType = (element: HTMLDivElement): DiagramNodeMeta["type"] => {
  if (element.classList.contains("topevent")) {
    return "topevent";
  }
  if (element.classList.contains("hazard")) {
    return "hazard";
  }
  if (element.classList.contains("threat")) {
    return "threat";
  }
  if (element.classList.contains("consequence")) {
    return "consequence";
  }
  return "bowtiecontrol";
};

const normalizeLabel = (label: string) => label.replaceAll(/\s+/g, " ").trim();

const getNodeKey = (element: HTMLDivElement) => {
  const labelElement = element.querySelector<HTMLElement>(".sh-vctext");
  const label = normalizeLabel(
    labelElement?.textContent ?? element.textContent ?? "",
  );
  const normalizedTransform = element.style.transform.replaceAll(/,\s+/g, ",");
  return `${label}@@${normalizedTransform}`;
};

const parseTranslate = (transform: string) => {
  const match = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(transform);

  return {
    x: match ? Number(match[1]) : 0,
    y: match ? Number(match[2]) : 0,
  };
};

const getTranslateStyle = ({ x, y }: Point) => `translate(${x}px, ${y}px)`;

const appendDynamicPath = (
  group: SVGGElement,
  pathData: string,
  strokeWidth = 2,
) => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

  path.setAttribute("d", pathData);
  path.setAttribute(
    "style",
    [
      "fill:none",
      `stroke:${CONNECTOR_STROKE}`,
      `stroke-width:${strokeWidth}px`,
      "opacity:1",
      "transition:200ms",
    ].join(";"),
  );

  group.appendChild(path);
};

const parsePathEndpoints = (pathData: string) => {
  const numbers = pathData.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];

  if (numbers.length < 4) {
    return null;
  }

  return {
    end: { x: numbers.at(-2) ?? 0, y: numbers.at(-1) ?? 0 },
    start: { x: numbers[0], y: numbers[1] },
  };
};

const isOwnerNode = (
  type: DiagramNodeMeta["type"],
): type is "threat" | "consequence" =>
  type === "threat" || type === "consequence";

const getBranchOwnerKey = (
  points: { end: Point; start: Point },
  nodes: DiagramNodeMeta[],
) => {
  return (
    nodes.find((node) => {
      if (!isOwnerNode(node.type)) {
        return false;
      }

      const isHorizontalRowLink =
        Math.abs(points.start.y - node.center.y) <= CONNECTOR_Y_TOLERANCE &&
        Math.abs(points.end.y - node.center.y) <= CONNECTOR_Y_TOLERANCE;
      const isTopEventCurve =
        (Math.abs(points.start.y - TOP_EVENT_PORT_Y) <= CONNECTOR_Y_TOLERANCE &&
          Math.abs(points.end.y - node.center.y) <= CONNECTOR_Y_TOLERANCE) ||
        (Math.abs(points.end.y - TOP_EVENT_PORT_Y) <= CONNECTOR_Y_TOLERANCE &&
          Math.abs(points.start.y - node.center.y) <= CONNECTOR_Y_TOLERANCE);

      if (!isHorizontalRowLink && !isTopEventCurve) {
        return false;
      }

      if (node.type === "threat") {
        return Math.max(points.start.x, points.end.x) < 1530;
      }

      return Math.min(points.start.x, points.end.x) > 1670;
    })?.key ?? null
  );
};

const getDistance = (
  firstPoint: { x: number; y: number },
  secondPoint: { x: number; y: number },
) => Math.hypot(firstPoint.x - secondPoint.x, firstPoint.y - secondPoint.y);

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

  return new Set(ALL_NODE_KEYS);
};

const collectDiagramMeta = (rootElement: HTMLDivElement): DiagramMeta => {
  const nodes = Array.from(
    rootElement.querySelectorAll<HTMLDivElement>(".drw-html > .sh.sh-shape"),
  ).map((element) => {
    const position = parseTranslate(element.style.transform);
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const key = getNodeKey(element);
    element.dataset.nodeKey = key;

    return {
      center: {
        x: position.x + width / 2,
        y: position.y + height / 2,
      },
      element,
      height,
      key,
      ports: Array.from(element.children).filter((child) =>
        child.classList.contains("sh-port"),
      ) as HTMLDivElement[],
      position,
      riskSections: Array.from(
        element.querySelectorAll<HTMLElement>(".bt-conseq-risk"),
      ),
      type: getNodeType(element),
      width,
    };
  });

  const nodeCenters = nodes.map((node) => ({
    center: node.center,
    key: node.key,
  }));

  const links = Array.from(
    rootElement.querySelectorAll<SVGPathElement>("svg .link"),
  ).map((element) => {
    const endpoints = parsePathEndpoints(element.getAttribute("d") ?? "");

    if (!endpoints) {
      return {
        branchOwnerKey: null,
        element,
        fromKey: null,
        points: null,
        toKey: null,
      };
    }

    const fromNode = nodeCenters.reduce<{
      distance: number;
      key: string | null;
    }>(
      (closestNode, node) => {
        const distance = getDistance(endpoints.start, node.center);

        if (distance < closestNode.distance) {
          return { distance, key: node.key };
        }

        return closestNode;
      },
      { distance: Number.POSITIVE_INFINITY, key: null },
    );

    const toNode = nodeCenters.reduce<{
      distance: number;
      key: string | null;
    }>(
      (closestNode, node) => {
        const distance = getDistance(endpoints.end, node.center);

        if (distance < closestNode.distance) {
          return { distance, key: node.key };
        }

        return closestNode;
      },
      { distance: Number.POSITIVE_INFINITY, key: null },
    );

    return {
      branchOwnerKey: getBranchOwnerKey(endpoints, nodes),
      element,
      fromKey: fromNode.key,
      points: endpoints,
      toKey: toNode.key,
    };
  });

  return { links, nodes };
};

interface DiagramsProps {
  containerRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  expansionLevel: number;
  transformStyle: React.CSSProperties;
}

function Diagrams({
  containerRef,
  contentRef,
  expansionLevel,
  transformStyle,
}: DiagramsProps) {
  const diagramMetaRef = useRef<DiagramMeta | null>(null);
  const dynamicLinksRef = useRef<SVGGElement | null>(null);
  const [collapseState, setCollapseState] = useState<{
    branches: string[];
    level: number;
  }>({
    branches: [],
    level: expansionLevel,
  });

  useEffect(() => {
    const diagramSurface = contentRef.current;
    if (!diagramSurface) {
      return;
    }

    diagramMetaRef.current = collectDiagramMeta(diagramSurface);
  }, [contentRef, expansionLevel]);

  useEffect(() => {
    const diagramSurface = contentRef.current;
    if (!diagramSurface) {
      return;
    }

    const handleDiagramClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const collapsePort = target.closest<HTMLDivElement>(
        ".sh-port-collapse, .sh-port-expand",
      );
      const toggleKey = collapsePort?.dataset.toggleKey;

      if (!toggleKey) {
        return;
      }

      setCollapseState((currentState) => ({
        branches: toggleCollapsedBranch(
          currentState.level === expansionLevel ? currentState.branches : [],
          toggleKey,
        ),
        level: expansionLevel,
      }));
    };

    const handleDiagramKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }

      const target = event.target as HTMLElement;
      const collapsePort = target.closest<HTMLDivElement>(
        ".sh-port-collapse, .sh-port-expand",
      );
      const toggleKey = collapsePort?.dataset.toggleKey;

      if (!toggleKey) {
        return;
      }

      event.preventDefault();
      setCollapseState((currentState) => ({
        branches: toggleCollapsedBranch(
          currentState.level === expansionLevel ? currentState.branches : [],
          toggleKey,
        ),
        level: expansionLevel,
      }));
    };

    diagramSurface.addEventListener("click", handleDiagramClick);
    diagramSurface.addEventListener("keydown", handleDiagramKeyDown);

    return () => {
      diagramSurface.removeEventListener("click", handleDiagramClick);
      diagramSurface.removeEventListener("keydown", handleDiagramKeyDown);
    };
  }, [contentRef, expansionLevel]);

  useEffect(() => {
    const diagramSurface = contentRef.current;
    if (!diagramSurface) {
      return;
    }

    if (!diagramMetaRef.current) {
      diagramMetaRef.current = collectDiagramMeta(diagramSurface);
    }

    const diagramMeta = diagramMetaRef.current;
    if (!diagramMeta) {
      return;
    }

    const currentLevel = Math.min(
      6,
      Math.max(1, expansionLevel),
    ) as ExpansionLevel;
    const visibleKeys = getBaseVisibleKeys(currentLevel);
    const collapsedBranchSet = new Set(
      collapseState.level === expansionLevel ? collapseState.branches : [],
    );

    if (collapsedBranchSet.has(TOP_EVENT_LEFT_BRANCH_KEY)) {
      ALL_LEFT_BRANCH_KEYS.forEach((key) => {
        visibleKeys.delete(key);
      });
    }

    if (collapsedBranchSet.has(TOP_EVENT_RIGHT_BRANCH_KEY)) {
      ALL_RIGHT_BRANCH_KEYS.forEach((key) => {
        visibleKeys.delete(key);
      });
    }

    if (currentLevel >= 4) {
      Object.entries(THREAT_BRANCHES).forEach(([ownerKey, branchKeys]) => {
        if (!collapsedBranchSet.has(ownerKey)) {
          return;
        }

        branchKeys.forEach((key) => {
          visibleKeys.delete(key);
        });
      });

      Object.entries(CONSEQUENCE_BRANCHES).forEach(([ownerKey, branchKeys]) => {
        if (!collapsedBranchSet.has(ownerKey)) {
          return;
        }

        branchKeys.forEach((key) => {
          visibleKeys.delete(key);
        });
      });
    }

    const collapsedBranchOwnerMap = new Map<string, string>();

    if (collapsedBranchSet.has(TOP_EVENT_LEFT_BRANCH_KEY)) {
      ALL_LEFT_BRANCH_KEYS.forEach((key) => {
        collapsedBranchOwnerMap.set(key, TOP_EVENT_LEFT_BRANCH_KEY);
      });
    }

    if (collapsedBranchSet.has(TOP_EVENT_RIGHT_BRANCH_KEY)) {
      ALL_RIGHT_BRANCH_KEYS.forEach((key) => {
        collapsedBranchOwnerMap.set(key, TOP_EVENT_RIGHT_BRANCH_KEY);
      });
    }

    Object.entries(THREAT_BRANCHES).forEach(([ownerKey, branchKeys]) => {
      if (!collapsedBranchSet.has(ownerKey)) {
        return;
      }

      branchKeys.forEach((key) => {
        collapsedBranchOwnerMap.set(key, ownerKey);
      });
    });

    Object.entries(CONSEQUENCE_BRANCHES).forEach(([ownerKey, branchKeys]) => {
      if (!collapsedBranchSet.has(ownerKey)) {
        return;
      }

      branchKeys.forEach((key) => {
        collapsedBranchOwnerMap.set(key, ownerKey);
      });
    });

    const simplifiedOwnerKeySet = new Set<string>();

    const topEventNode = diagramMeta.nodes.find(
      (node) => node.key === TOP_EVENT_KEY,
    );

    if (currentLevel <= 3) {
      [...THREAT_KEYS, ...CONSEQUENCE_KEYS].forEach((key) => {
        if (visibleKeys.has(key)) {
          simplifiedOwnerKeySet.add(key);
        }
      });
    } else {
      collapsedBranchSet.forEach((key) => {
        if (
          (THREAT_BRANCHES[key] || CONSEQUENCE_BRANCHES[key]) &&
          visibleKeys.has(key)
        ) {
          simplifiedOwnerKeySet.add(key);
        }
      });
    }

    diagramMeta.nodes.forEach((node) => {
      const isVisible = visibleKeys.has(node.key);
      const collapsedOwnerKey = collapsedBranchOwnerMap.get(node.key);
      const isCollapsedHiddenNode = Boolean(collapsedOwnerKey) && !isVisible;
      const nodeLabel = node.key.split("@@")[0];
      node.element.style.transform = getTranslateStyle(node.position);
      node.element.style.zIndex = "";
      node.element.style.pointerEvents = "";

      if (isCollapsedHiddenNode && topEventNode) {
        const ownerNode =
          collapsedOwnerKey === TOP_EVENT_LEFT_BRANCH_KEY ||
          collapsedOwnerKey === TOP_EVENT_RIGHT_BRANCH_KEY
            ? topEventNode
            : (diagramMeta.nodes.find(
                (candidate) => candidate.key === collapsedOwnerKey,
              ) ?? topEventNode);
        const collapseAnchorX =
          collapsedOwnerKey === TOP_EVENT_RIGHT_BRANCH_KEY ||
          ownerNode.type === "consequence"
            ? topEventNode.position.x +
              topEventNode.width +
              RIGHT_COLLAPSED_STACK_X_OFFSET
            : topEventNode.position.x - LEFT_COLLAPSED_STACK_X_OFFSET;
        const collapseAnchor = {
          x: collapseAnchorX,
          y: ownerNode.center.y + COLLAPSED_STACK_Y_OFFSET,
        };

        node.element.style.display = "block";
        node.element.style.opacity = COLLAPSED_NODE_OPACITY;
        node.element.style.pointerEvents = "none";
        node.element.style.transform = getTranslateStyle(collapseAnchor);
        node.element.style.zIndex = "-999";
      } else {
        node.element.style.display = isVisible ? "block" : "none";
        node.element.style.opacity = isVisible ? "1" : "0";
        node.element.style.pointerEvents = isVisible ? "" : "none";

        if (
          isVisible &&
          node.type === "threat" &&
          collapsedBranchSet.has(node.key)
        ) {
          node.element.style.transform = getTranslateStyle({
            x: 1280,
            y: node.position.y,
          });
        } else if (
          isVisible &&
          node.type === "consequence" &&
          collapsedBranchSet.has(node.key)
        ) {
          node.element.style.transform = getTranslateStyle({
            x: 1780,
            y: node.position.y,
          });
        }
      }

      node.riskSections.forEach((riskSection) => {
        riskSection.style.display =
          isVisible && node.type === "consequence" && currentLevel >= 4
            ? "block"
            : "none";
      });

      node.ports.forEach((port, index) => {
        port.className = "sh sh-port sh-port-collapse";
        port.onclick = null;
        port.dataset.toggleKey = "";
        port.dataset.collapsed = "false";
        port.onkeydown = null;
        port.style.cursor = "default";
        port.style.display = "none";
        port.style.opacity = "1";
        port.tabIndex = -1;
        port.removeAttribute("aria-label");
        port.removeAttribute("role");

        if (!isVisible) {
          return;
        }

        if (node.type === "topevent" && index < 2) {
          const toggleKey =
            index === 0
              ? TOP_EVENT_LEFT_BRANCH_KEY
              : TOP_EVENT_RIGHT_BRANCH_KEY;
          port.dataset.toggleKey = toggleKey;
          const isCollapsed = collapsedBranchSet.has(toggleKey);
          port.className = `sh sh-port ${isCollapsed ? "sh-port-expand" : "sh-port-collapse"}`;
          port.dataset.collapsed = isCollapsed ? "true" : "false";
          port.tabIndex = 0;
          port.setAttribute("role", "button");
          port.setAttribute(
            "aria-label",
            `${isCollapsed ? "Expand" : "Collapse"} ${index === 0 ? "left" : "right"} side of ${nodeLabel}`,
          );
          port.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            setCollapseState((currentState) => ({
              branches: toggleCollapsedBranch(
                currentState.level === expansionLevel
                  ? currentState.branches
                  : [],
                toggleKey,
              ),
              level: expansionLevel,
            }));
          };
          port.onkeydown = (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              port.click();
            }
          };
          port.style.cursor = "pointer";
          port.style.display = "block";
          return;
        }

        if (
          node.type === "threat" &&
          currentLevel >= 2 &&
          index === node.ports.length - 1
        ) {
          port.dataset.toggleKey = node.key;
          const isCollapsed = collapsedBranchSet.has(node.key);
          port.className = `sh sh-port ${isCollapsed ? "sh-port-expand" : "sh-port-collapse"}`;
          port.dataset.collapsed = isCollapsed ? "true" : "false";
          port.tabIndex = 0;
          port.setAttribute("role", "button");
          port.setAttribute(
            "aria-label",
            `${isCollapsed ? "Expand" : "Collapse"} ${nodeLabel}`,
          );
          port.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            setCollapseState((currentState) => ({
              branches: toggleCollapsedBranch(
                currentState.level === expansionLevel
                  ? currentState.branches
                  : [],
                node.key,
              ),
              level: expansionLevel,
            }));
          };
          port.onkeydown = (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              port.click();
            }
          };
          port.style.cursor = "pointer";
          port.style.display = "block";
          return;
        }

        if (node.type === "consequence" && currentLevel >= 2 && index === 0) {
          port.dataset.toggleKey = node.key;
          const isCollapsed = collapsedBranchSet.has(node.key);
          port.className = `sh sh-port ${isCollapsed ? "sh-port-expand" : "sh-port-collapse"}`;
          port.dataset.collapsed = isCollapsed ? "true" : "false";
          port.tabIndex = 0;
          port.setAttribute("role", "button");
          port.setAttribute(
            "aria-label",
            `${isCollapsed ? "Expand" : "Collapse"} ${nodeLabel}`,
          );
          port.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            setCollapseState((currentState) => ({
              branches: toggleCollapsedBranch(
                currentState.level === expansionLevel
                  ? currentState.branches
                  : [],
                node.key,
              ),
              level: expansionLevel,
            }));
          };
          port.onkeydown = (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              port.click();
            }
          };
          port.style.cursor = "pointer";
          port.style.display = "block";
        }
      });
    });

    const dynamicLinksGroup = dynamicLinksRef.current;

    if (dynamicLinksGroup) {
      dynamicLinksGroup.replaceChildren();

      if (topEventNode) {
        diagramMeta.nodes.forEach((node) => {
          if (!simplifiedOwnerKeySet.has(node.key)) {
            return;
          }

          const isThreat = node.type === "threat";
          const isIndividuallyCollapsed =
            currentLevel >= 4 && collapsedBranchSet.has(node.key);
          const nodeX = isIndividuallyCollapsed
            ? isThreat
              ? 1280
              : 1780
            : node.position.x;

          const start = isThreat
            ? { x: nodeX + node.width, y: node.center.y }
            : {
                x: topEventNode.position.x + topEventNode.width - 5,
                y: topEventNode.center.y,
              };
          const end = isThreat
            ? { x: topEventNode.position.x + 5, y: topEventNode.center.y }
            : { x: nodeX, y: node.center.y };

          let firstControlX: number;
          let secondControlX: number;

          if (isIndividuallyCollapsed) {
            const controlOffset = Math.max(
              30,
              Math.abs(end.x - start.x) * 0.35,
            );
            firstControlX = start.x + controlOffset;
            secondControlX = end.x - controlOffset;
          } else {
            firstControlX = isThreat ? start.x + 240 : start.x + 180;
            secondControlX = isThreat ? end.x - 220 : end.x - 240;
          }

          appendDynamicPath(
            dynamicLinksGroup,
            `M${start.x},${start.y}C${firstControlX},${start.y} ${secondControlX},${end.y} ${end.x},${end.y}`,
          );
        });
      }
    }

    diagramMeta.links.forEach((link) => {
      let isVisible =
        !link.fromKey ||
        !link.toKey ||
        (visibleKeys.has(link.fromKey) && visibleKeys.has(link.toKey));

      if (link.branchOwnerKey) {
        isVisible =
          !simplifiedOwnerKeySet.has(link.branchOwnerKey) &&
          visibleKeys.has(link.branchOwnerKey);
      }

      // Hide original SVG links whose endpoint is a visually-moved (individually-collapsed)
      // threat/consequence node — the corrected dynamic path replaces them.
      if (
        currentLevel >= 4 &&
        isVisible &&
        link.fromKey &&
        link.toKey &&
        (collapsedBranchSet.has(link.fromKey) ||
          collapsedBranchSet.has(link.toKey))
      ) {
        isVisible = false;
      }

      link.element.style.display = isVisible ? "block" : "none";
      link.element.style.opacity = isVisible ? "1" : "0";
    });
  }, [collapseState, contentRef, expansionLevel]);

  return (
    <div
      id="diagramdiv"
      ref={containerRef}
      style={{ overflow: "hidden", position: "relative", background: "white" }}
    >
      <div
        className="drw-surface drw-CGoView"
        ref={contentRef}
        style={transformStyle}
      >
        <div
          className="drw-layer drw-selection"
          style={{ width: "2570px", height: "896px" }}
        ></div>
        <svg
          className="drw-layer drw-svg"
          shapeRendering="auto"
          width="2570"
          height="896"
        >
          <g ref={dynamicLinksRef}></g>
          <g>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1605,316C1605,341.6 1605,354.4 1605,380"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1280.5,25C1276.1,25 1273.9,25 1269.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1120.5,25C1116.1,25 1113.9,25 1109.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M960.5,25C956.1,25 953.9,25 949.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M800.5,25C796.1,25 793.9,25 789.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M640.5,25C636.1,25 633.9,25 629.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M480.5,25C476.1,25 473.9,25 469.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1535,448C1492.8,448 1471.7,25 1429.5,25"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M320.5,25C315.1,25 312.4,24 307,24"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1280.5,179C1276.1,179 1273.9,179 1269.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1120.5,179C1116.1,179 1113.9,179 1109.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M960.5,179C956.1,179 953.9,179 949.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M800.5,179C796.1,179 793.9,179 789.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M640.5,179C636.1,179 633.9,179 629.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M480.5,179C476.1,179 473.9,179 469.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M320.5,179C316.1,179 313.9,179 309.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1535,448C1492.8,448 1471.7,179 1429.5,179"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M160.5,179C155.1,179 152.4,178 147,178"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1280.5,333C1276.1,333 1273.9,333 1269.5,333"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1120.5,333C1116.1,333 1113.9,333 1109.5,333"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M960.5,333C956.1,333 953.9,333 949.5,333"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1535,448C1492.8,448 1471.7,333 1429.5,333"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M800.5,333C795.1,333 792.4,332 787,332"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1280.5,487C1276.1,487 1273.9,487 1269.5,487"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1120.5,487C1116.1,487 1113.9,487 1109.5,487"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1535,448C1492.8,448 1471.7,487 1429.5,487"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M960.5,487C955.1,487 952.4,486 947,486"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1280.5,671C1276.1,671 1273.9,671 1269.5,671"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1120.5,671C1116.1,671 1113.9,671 1109.5,671"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M960.5,671C956.1,671 953.9,671 949.5,671"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1535,448C1492.8,448 1471.7,671 1429.5,671"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M800.5,671C795.1,671 792.4,670 787,670"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1280.5,811C1276.1,811 1273.9,811 1269.5,811"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1120.5,811C1116.1,811 1113.9,811 1109.5,811"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M960.5,811C956.1,811 953.9,811 949.5,811"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1535,448C1492.8,448 1471.7,811 1429.5,811"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M800.5,811C795.1,811 792.4,810 787,810"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1929.5,278C1933.9,278 1936.1,278 1940.5,278"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2089.5,278C2093.9,278 2096.1,278 2100.5,278"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1675,448C1717.2,448 1738.3,278 1780.5,278"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2249.5,278C2254.9,278 2257.6,277 2263,277"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1929.5,418C1933.9,418 1936.1,418 1940.5,418"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2089.5,418C2093.9,418 2096.1,418 2100.5,418"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2249.5,418C2253.9,418 2256.1,418 2260.5,418"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1675,448C1717.2,448 1738.3,418 1780.5,418"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2409.5,418C2414.9,418 2417.6,417 2423,417"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1929.5,558C1933.9,558 1936.1,558 1940.5,558"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2089.5,558C2093.9,558 2096.1,558 2100.5,558"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2249.5,558C2253.9,558 2256.1,558 2260.5,558"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M1675,448C1717.2,448 1738.3,558 1780.5,558"
            ></path>
            <path
              className="link"
              style={{
                fill: "none",
                stroke: "rgb(64,64,64)",
                strokeWidth: "2px",
                opacity: 1,
                transition: "200ms",
              }}
              d="M2409.5,558C2414.9,558 2417.6,557 2423,557"
            ></path>
          </g>
        </svg>
        <div
          className="drw-layer drw-html"
          style={{ width: "2570px", height: "896px" }}
        >
          <div
            className="sh sh-shape topevent"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1530px,373px)",
              opacity: 1,
            }}
          >
            <div className="sh bt-topevent-shape">
              <div
                className="sh sh-vctext-container"
                style={{
                  border: "1px solid black",
                  top: "22px",
                  left: "22px",
                  width: "106px",
                  maxHeight: "106px",
                  minHeight: "106px",
                }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    maxHeight: "96px",
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Take off during runway incursion
                </div>
              </div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-2px", top: "68px" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "138px", top: "68px" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "0px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape hazard"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1530px,221px)",
              opacity: 1,
            }}
          >
            <div className="sh bt-hazard-shape">
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  AV-H.01 Aircraft take off
                </div>
              </div>
              <div
                className="sh bt-hazard-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "88px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape threat"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(160px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-threat-shape"
              style={{
                background: "linear-gradient(0deg,blue 0%,white 50%,blue 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Poor visibility / bad weather conditions
                </div>
              </div>
              <div
                className="sh bt-threat-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1280px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Rejected Take Off (RTO)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1120px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Flight crew qualification / competence
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(960px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Enhanced vision system (EVS)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(800px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Head-up display (HUD)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(640px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Low visibility procedures (LVP)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(480px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Low visibility operations — General operating rules
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(320px,0px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Converted meteorological visibility (CMV)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape threat"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(0px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-threat-shape"
              style={{
                background: "linear-gradient(0deg,blue 0%,white 50%,blue 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Taxiing aircraft / other vehicle on runway
                </div>
              </div>
              <div
                className="sh bt-threat-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1280px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                {" "}
                Airport Surface Detection Equipment, Model X (ASDE-X)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1120px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                ASDE-3 radar &amp; Airport Movement Area Safety System (AMASS)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(960px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Rejected Take Off (RTO)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(800px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Personnel qualification / competence
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(640px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Appropriate maps and charts
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(480px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                {" "}
                Adequate ground marking and lighting
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(320px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Holding points or ground traffic patterns
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(160px,154px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Guidance procedures
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape threat"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(640px,308px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-threat-shape"
              style={{
                background: "linear-gradient(0deg,blue 0%,white 50%,blue 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Wildlife in path
                </div>
              </div>
              <div
                className="sh bt-threat-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1280px,308px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Bird Protection Unit
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1120px,308px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Rejected Take Off (RTO)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(960px,308px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                {" "}
                Airport Surface Detection Equipment, Model X (ASDE-X)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(800px,308px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Fencing / Long Grass
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape threat"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(800px,462px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-threat-shape"
              style={{
                background: "linear-gradient(0deg,blue 0%,white 50%,blue 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Miscommunication in ATC tower
                </div>
              </div>
              <div
                className="sh bt-threat-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1280px,462px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Standard radio procedures (ATC - Cockpit)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1120px,462px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Flight crews maintain vigilant lookout and listen out for other
                traffic manoeuvring on the ground.{" "}
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(960px,462px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Challenge Inadequate Information from ATC
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape threat"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(640px,646px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-threat-shape"
              style={{
                background: "linear-gradient(0deg,blue 0%,white 50%,blue 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Pilot error
                </div>
              </div>
              <div
                className="sh bt-threat-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1280px,646px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Flight crew Minimum Experience Levels
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1120px,646px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Health monitoring system
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(960px,646px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Suitable rest periods
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(800px,646px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Periodical medical check
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape threat"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(640px,786px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-threat-shape"
              style={{
                background: "linear-gradient(0deg,blue 0%,white 50%,blue 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Pedestrian / vehicle deviation
                </div>
              </div>
              <div
                className="sh bt-threat-extra-info"
                style={{ display: "none" }}
              ></div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1280px,786px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                ATC monitoring movements
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1120px,786px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Warning signs
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(960px,786px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Gates with locks
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(800px,786px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Fencing
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape consequence"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2260px,253px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-conseq-shape"
              style={{
                background: "linear-gradient(0deg,red 0%,white 50%,red 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Collision between aircraft &amp; other party or object
                </div>
              </div>
              <div className="bt-conseq-risk">
                <div className="bt-risk-row">
                  <div
                    className="sh bt-risk-box"
                    title="People (Inherent): B5 - 
Manage for Continuous Improvement"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,128,0)",
                    }}
                  >
                    B5
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Assets (Inherent): D4 - 
Intolerable"
                    style={{ color: "rgb(0,0,0)", background: "rgb(255,0,0)" }}
                  >
                    D4
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Environment (Inherent): B2 - 
Incorporate Risk Reduction Measures"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,255,0)",
                    }}
                  >
                    B2
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Reputation (Inherent): B4 - 
Manage for Continuous Improvement"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,128,0)",
                    }}
                  >
                    B4
                  </div>
                </div>
              </div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1780px,253px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Runway incursion procedure
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1940px,253px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Evasive manoeuvre
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2100px,253px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Design standards aircraft
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape consequence"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2420px,393px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-conseq-shape"
              style={{
                background: "linear-gradient(0deg,red 0%,white 50%,red 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Blunt impact to passengers / flight crew
                </div>
              </div>
              <div className="bt-conseq-risk">
                <div className="bt-risk-row">
                  <div
                    className="sh bt-risk-box"
                    title="People (Inherent): C4 - 
Manage for Continuous Improvement"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,128,0)",
                    }}
                  >
                    C4
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Assets (Inherent): C2 - 
Incorporate Risk Reduction Measures"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,255,0)",
                    }}
                  >
                    C2
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Environment (Inherent): A0 - 
No impact"
                    style={{ color: "rgb(0,0,0)", background: "rgb(0,255,0)" }}
                  >
                    A0
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Reputation (Inherent): C4 - 
Manage for Continuous Improvement"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,128,0)",
                    }}
                  >
                    C4
                  </div>
                </div>
              </div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1780px,393px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Runway incursion procedure
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1940px,393px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Evasive manoeuvre
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2100px,393px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Applying first aid
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2260px,393px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Wearing a seatbelt
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape consequence"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2420px,533px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-conseq-shape"
              style={{
                background: "linear-gradient(0deg,red 0%,white 50%,red 99%)",
              }}
            >
              <div
                className="sh sh-vctext-container"
                style={{ border: "1px solid silver", minHeight: "70px" }}
              >
                <div
                  className="sh-vctext sh-font"
                  style={{
                    fontStyle: "normal",
                    fontFamily: "Verdana",
                    color: "rgb(0,0,0)",
                  }}
                >
                  Injuries / fatalities persons in the vicinity
                </div>
              </div>
              <div className="bt-conseq-risk">
                <div className="bt-risk-row">
                  <div
                    className="sh bt-risk-box"
                    title="People (Inherent): B5 - 
Manage for Continuous Improvement"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,128,0)",
                    }}
                  >
                    B5
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Assets (Inherent): B2 - 
Incorporate Risk Reduction Measures"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,255,0)",
                    }}
                  >
                    B2
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Environment (Inherent): A0 - 
No impact"
                    style={{ color: "rgb(0,0,0)", background: "rgb(0,255,0)" }}
                  >
                    A0
                  </div>
                  <div
                    className="sh bt-risk-box"
                    title="Reputation (Inherent): B4 - 
Manage for Continuous Improvement"
                    style={{
                      color: "rgb(0,0,0)",
                      background: "rgb(255,128,0)",
                    }}
                  >
                    B4
                  </div>
                </div>
              </div>
            </div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-4px", top: "17px" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "140px", top: "17px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1780px,533px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                APCM
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(1940px,533px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Controlled access to runway environment
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2100px,533px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Control over area around aerodrome (external)
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
          <div
            className="sh sh-shape bowtiecontrol"
            style={{
              transition: "transform 200ms,opacity 200ms",
              transform: "translate(2260px,533px)",
              opacity: 1,
            }}
          >
            <div
              className="sh bt-barrier-shape"
              style={{
                background:
                  "linear-gradient(0deg,black 0%,white 50%,black 99%)",
                height: "50px",
                width: "18px",
              }}
            ></div>
            <div
              className="sh bt-barrier-shape"
              style={{ display: "none" }}
            ></div>
            <svg
              className="sh bt-barrier-line"
              shapeRendering="auto"
              style={{ height: "50px", width: "150px", top: "0px" }}
            >
              <line
                className="sh"
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                style={{
                  fill: "none",
                  stroke: "rgb(64,64,64)",
                  strokeWidth: "2px",
                }}
              ></line>
            </svg>
            <div
              className="sh sh-vctext-container"
              style={{
                border: "2px solid rgb(128,128,128)",
                width: "150px",
                minHeight: "60px",
              }}
            >
              <div
                className="sh-vctext sh-font"
                style={{
                  fontStyle: "normal",
                  fontFamily: "Verdana",
                  color: "rgb(0,0,0)",
                }}
              >
                Runway end safety area / soft bed
              </div>
            </div>
            <div
              className="sh bt-barrier-extra-info"
              style={{ display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", top: "-2px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "142.5px", top: "18px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "68px", display: "none" }}
            ></div>
            <div
              className="sh sh-port sh-port-collapse"
              style={{ left: "-6.5px", top: "18px", display: "none" }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Diagrams;
