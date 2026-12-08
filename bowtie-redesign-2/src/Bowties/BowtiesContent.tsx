import { toPng } from "html-to-image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Filters from "./Filters";
import BowtiesTable from "./BowtiesTable";
import { useZoomPan } from "../hooks/useZoomPan";

interface ProfileOption {
  label: string;
  quickLevel?: number;
  value: string;
}

const PROFILE_OPTIONS: ProfileOption[] = [
  {
    value: "559347ca-c012-4e50-b8a1-0ee43c143109",
    label: "Default",
  },
  {
    value: "391a6bf9-0595-46c0-bed2-b9297d115421",
    label: "Showcase",
  },
  {
    value: "70a452d1-a71b-4fb7-a3c7-361aaf129f47",
    label: "1 Effectiveness",
    quickLevel: 1,
  },
  {
    value: "6aaeddc0-29f8-43a4-9b5f-6cd104ee0664",
    label: "2 Eff. + Barrier type",
    quickLevel: 2,
  },
  {
    value: "685e6596-3a61-40c1-b9fd-c1750dd67f29",
    label: "3 Eff. + Barrier type + Accountable",
    quickLevel: 3,
  },
  {
    value: "11a8d89a-0c60-4e9e-a2d6-45ca0c438aa7",
    label: "4 Barrier data + Activities",
    quickLevel: 4,
  },
  {
    value: "37c3e25b-8058-4902-9f57-d0245404f92f",
    label: "5 Barrier data + Activities + Actions",
    quickLevel: 5,
  },
  {
    value: "f529c8f9-2368-4714-9db1-0da1533423aa",
    label: "6 5 + Criticality + Document links",
    quickLevel: 6,
  },
  {
    value: "d316333c-c558-4de2-bebd-4a8335c06abd",
    label: "7 6 + Frequency",
  },
  {
    value: "0e3df750-f60e-4ce6-8636-c8a78272ec0a",
    label: "8 Audits",
  },
  {
    value: "bef4b02b-4280-4df6-b9bd-59e269b51181",
    label: "9 BowTieXL",
  },
];

const DEFAULT_PROFILE_ID = PROFILE_OPTIONS[0].value;
const DEFAULT_EXPANSION_LEVEL = 4;

const BowtiesContent = () => {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const [expansionLevel, setExpansionLevel] = useState<number>(
    DEFAULT_EXPANSION_LEVEL,
  );
  const [isTreeVisible, setIsTreeVisible] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState(DEFAULT_PROFILE_ID);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    containerRef,
    contentRef,
    panBy,
    scale,
    zoomIn,
    zoomOut,
    zoomToFit,
    transformStyle,
  } = useZoomPan();

  const toggleTreeVisibility = useCallback(() => {
    setIsTreeVisible((currentValue) => !currentValue);
  }, []);

  const handleProfileChange = useCallback((profileId: string) => {
    setSelectedProfile(profileId);
  }, []);

  const handleSelectExpansionLevel = useCallback((level: number) => {
    setExpansionLevel(level);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === viewerRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleSaveImage = useCallback(async () => {
    const diagramElement = containerRef.current;
    if (!diagramElement) {
      return;
    }

    try {
      const activeProfileLabel =
        PROFILE_OPTIONS.find((profile) => profile.value === selectedProfile)
          ?.label ?? "default";
      const exportName = activeProfileLabel
        .toLowerCase()
        .replaceAll(/[^a-z0-9]+/g, "-")
        .replaceAll(/^-|-$/g, "");

      const dataUrl = await toPng(diagramElement, {
        backgroundColor: "#ffffff",
        cacheBust: true,
        pixelRatio: 2,
        skipFonts: true,
      });

      const downloadLink = document.createElement("a");
      downloadLink.download = `bowtie-${exportName}.png`;
      downloadLink.href = dataUrl;
      downloadLink.click();
    } catch (error) {
      console.error("Unable to export bowtie image", error);
    }
  }, [containerRef, selectedProfile]);

  const handleToggleFullscreen = useCallback(async () => {
    const viewerElement = viewerRef.current;
    if (!viewerElement) {
      return;
    }

    if (document.fullscreenElement === viewerElement) {
      await document.exitFullscreen();
      return;
    }

    if (viewerElement.requestFullscreen) {
      await viewerElement.requestFullscreen();
    }
  }, []);

  const handleViewerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      const collapsePort = target.closest<HTMLElement>(
        ".sh-port-collapse[data-toggle-key]",
      );

      if (
        collapsePort &&
        (event.key === "Enter" || event.key === " ") &&
        collapsePort.dataset.toggleKey
      ) {
        event.preventDefault();
        collapsePort.click();
        return;
      }

      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable
      ) {
        return;
      }

      const panStep = event.shiftKey ? 160 : 80;

      if (/^[1-6]$/.test(event.key)) {
        event.preventDefault();
        setExpansionLevel(Number(event.key));
        return;
      }

      switch (event.key) {
        case "+":
        case "=":
        case "NumpadAdd":
          event.preventDefault();
          zoomIn();
          break;
        case "-":
        case "NumpadSubtract":
          event.preventDefault();
          zoomOut();
          break;
        case "0":
          event.preventDefault();
          zoomToFit();
          break;
        case "ArrowUp":
          event.preventDefault();
          panBy(0, panStep);
          break;
        case "ArrowDown":
          event.preventDefault();
          panBy(0, -panStep);
          break;
        case "ArrowLeft":
          event.preventDefault();
          panBy(panStep, 0);
          break;
        case "ArrowRight":
          event.preventDefault();
          panBy(-panStep, 0);
          break;
        case "f":
        case "F":
          event.preventDefault();
          void handleToggleFullscreen();
          break;
        case "t":
        case "T":
          event.preventDefault();
          toggleTreeVisibility();
          break;
        case "Escape":
          if (document.fullscreenElement === viewerRef.current) {
            event.preventDefault();
            void document.exitFullscreen();
          }
          break;
        default:
          break;
      }
    },
    [
      handleToggleFullscreen,
      panBy,
      toggleTreeVisibility,
      zoomIn,
      zoomOut,
      zoomToFit,
    ],
  );

  return (
    <div
      ref={viewerRef}
      id="ovd-content"
      className="body-content mt-4"
      onKeyDownCapture={handleViewerKeyDown}
      style={{
        background: "white",
        display: "flex",
        flexDirection: "column",
        height: isFullscreen ? "100vh" : undefined,
        minHeight: "100%",
        position: "relative",
        transform: isFullscreen ? "none" : "translateX(72px)",
        width: isFullscreen ? "100vw" : "calc(100% - 72px)",
        zIndex: "0",
      }}
    >
      <Filters
        expansionLevel={expansionLevel}
        isFullscreen={isFullscreen}
        isTreeVisible={isTreeVisible}
        onProfileChange={handleProfileChange}
        onSaveImage={handleSaveImage}
        onSelectExpansionLevel={handleSelectExpansionLevel}
        onToggleFullscreen={handleToggleFullscreen}
        onTreeToggle={toggleTreeVisibility}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onZoomToFit={zoomToFit}
        scale={scale}
        selectedProfile={selectedProfile}
      />
      <BowtiesTable
        containerRef={containerRef}
        contentRef={contentRef}
        expansionLevel={expansionLevel}
        isTreeVisible={isTreeVisible}
        transformStyle={transformStyle}
      />

      {/* Any additional panels/modals go here */}
    </div>
  );
};

export default BowtiesContent;
