import { useEffect, useRef, useState } from "react";

interface FiltersProps {
  expansionLevel: number;
  isFullscreen: boolean;
  isTreeVisible: boolean;
  onProfileChange: (profileId: string) => void;
  onSaveImage: () => void | Promise<void>;
  onSelectExpansionLevel: (level: number) => void;
  onToggleFullscreen: () => void | Promise<void>;
  onTreeToggle: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomToFit: () => void;
  scale: number;
  selectedProfile: string;
}

const Filters = ({
  expansionLevel,
  isFullscreen,
  isTreeVisible,
  onProfileChange,
  onSaveImage,
  onSelectExpansionLevel,
  onToggleFullscreen,
  onTreeToggle,
  onZoomIn,
  onZoomOut,
  onZoomToFit,
  scale,
  selectedProfile,
}: FiltersProps) => {
  const diagramAndToolbar = "diagramAndToolBar";
  const treeMenuRef = useRef<HTMLDivElement | null>(null);
  const [isTreeMenuOpen, setIsTreeMenuOpen] = useState(false);

  const getExpansionButtonClassName = (level: number) =>
    `btn btn-default${expansionLevel === level ? " active" : ""}`;

  useEffect(() => {
    if (!isTreeMenuOpen) {
      return undefined;
    }

    const handleDocumentMouseDown = (event: MouseEvent) => {
      if (treeMenuRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsTreeMenuOpen(false);
    };

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsTreeMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleDocumentMouseDown);
    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleDocumentMouseDown);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isTreeMenuOpen]);

  return (
    <div
      id={diagramAndToolbar}
      className="panel panel-default"
      style={{ width: "100%" }}
      data-allow-fullscreen
      data-controller="bowtie-viewer"
    >
      <div className="panel-heading clearfix">
        <div ref={treeMenuRef} className="btn-group btn-group-sm">
          <button
            type="button"
            id="btnTree"
            className={`btn btn-default${isTreeVisible ? " active" : ""}`}
            aria-pressed={isTreeVisible}
            onClick={onTreeToggle}
          >
            <span className="halflings halflings-list"></span>
          </button>
          <button
            type="button"
            className="btn btn-default"
            aria-expanded={isTreeMenuOpen}
            data-controller="dropdown"
            data-action="click@document->dropdown#close keydown.esc->dropdown#close dropdown#toggle:stop"
            onClick={() => {
              setIsTreeMenuOpen((currentValue) => !currentValue);
            }}
          >
            <span className="caret"></span>
          </button>
          <ul
            className={`dropdown-menu treeview-menu${isTreeMenuOpen ? " show" : ""}`}
          >
            <li>
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  setIsTreeMenuOpen(false);
                }}
              >
                BowTie Groups
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  setIsTreeMenuOpen(false);
                }}
              >
                Organizational Units
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  setIsTreeMenuOpen(false);
                }}
              >
                Global hazards
              </a>
            </li>
          </ul>
        </div>
        <button
          type="button"
          id="btnFilter"
          className="btn btn-default btn-sm"
          data-controller="open"
          data-open-modal-outlet="#filter-modal"
          data-action="open#modal"
        >
          <span className="halflings halflings-filter"></span> Filter
        </button>
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            id="btnEdit"
            className="btn btn-default"
            data-controller="tooltip"
            title="Open with…"
            data-tooltip-placement-value="bottom"
            data-tooltip-container-value="#diagramAndToolBar"
            aria-label="Open with…"
          >
            <img
              alt=""
              className="img-but"
              src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgdmlld0JveD0iMCAwIDE2MCAxNjAiIHZlcnNpb249IjEuMSIgaWQ9InN2ZzIyIiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiPg0KICA8ZGVmcyBpZD0iZGVmczQiPg0KICA8L2RlZnM+DQogIDxwYXRoIGNsYXNzPSJjbHMtMSIgZD0ibSAzOC42MDc2MjcsODMuODE2NTQ3IGEgOS4zNSw5LjM1IDAgMCAxIDAsLTE2LjI1IGwgMjIsLTEyLjU3IC00Ny41LC0yNy4wOSBhIDQuMzUsNC4zNSAwIDAgMCAtNi41LDMuNzQgdiA4OC4wMDAwMDMgYSA0LjM1LDQuMzUgMCAwIDAgNi41LDMuNzggbCA0Ny41LC0yNy4wMzAwMDggeiIgaWQ9InBhdGg4IiBzdHlsZT0iZmlsbDojMGEyMjVkO2ZpbGwtb3BhY2l0eToxIiAvPg0KICA8cGF0aCBjbGFzcz0iY2xzLTEiIGQ9Im0gMTI2LjM0NjMsMTE5LjcwNjU1IHYgLTg4LjA2MDAwMyBhIDQuMzUsNC4zNSAwIDAgMCAtNi41LC0zLjc4IGwgLTc3LjIxOTk5OCw0NCBhIDQuMzUsNC4zNSAwIDAgMCAwLDcuNTYgbCA3Ny4yMTk5OTgsNDQuMDAwMDAzIGEgNC4zNSw0LjM1IDAgMCAwIDYuNSwtMy43MiB6IiBpZD0icGF0aDEwIiBzdHlsZT0iZmlsbDojMGEyMjVkO2ZpbGwtb3BhY2l0eToxIiAvPg0KICA8cGF0aCBjbGFzcz0iY2xzLTEiIGQ9Im0gMTQzLjE3NjMsNi44MzY1NDU5IC03OS4yMzUyMjYsLTAuMDkyNDM1IGMgLTIuMjA5MTM3LC0wLjAwMjU4IC0zLjk5MzI3MiwxLjc5MDg3MiAtNCw0LjAwMDAwMTIgdiAzMC4zNSBsIDYuNzk4MzQ0LC00LjQ0NzU2NSAtMC4wOTI0MywtMjMuNDczODMxIDczLjU0NjEwNywwLjA5MjQ0IDAsMTIwLjEzODYxOSAtNzMuMzYxMjM3LDNlLTUgdiAtMjMuNDkxNjUgbCAtNi43MDU5MDksLTQuODM3MzEgdiAzMC44NSBjIDAsMi4yMDkxNCAxLjc5MDg2MywzLjk5NzQgNCw0IGwgNzguNDk1NzQ2LDAuMDkyNCBjIDIuMjA5MTQsMC4wMDMgMy45OTAyMSwtMS43OTA4OSA0LC00IGwgMC41NTQ2MSwtMTI1LjE4MDY5MyBjIDAuMDEsLTIuMjA5MTE4OSAtMS43OTA4NiwtMy45OTc0MjM5IC00LC00LjAwMDAwMTEgeiIgaWQ9InBhdGgxMiIgc3R5bGU9ImZpbGw6IzBhMjI1ZDtmaWxsLW9wYWNpdHk6MSIgLz4NCjwvc3ZnPg=="
            />
          </button>
        </div>
        <div className="btn-group btn-group-sm">
          <a id="btnDrafts" className="btn btn-default disabled">
            Drafts <span className="badge">0</span>
          </a>
        </div>
        <div className="btn-toolbar pull-right">
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              id="btnZoomFit"
              className="btn btn-default"
              data-controller="tooltip"
              title="Zoom to fit"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Zoom to fit"
              onClick={onZoomToFit}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgaWQ9InN2ZzIiIHZlcnNpb249IjEuMCIgdmlld0JveD0iMCAwIDk2IDk2Ij4NCiAgPGRlZnMgaWQ9ImRlZnM0IiAvPg0KICA8ZyBpZD0ibGF5ZXIzIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxjaXJjbGUgc3R5bGU9ImNvbG9yOiMwMDAwMDA7ZGlzcGxheTppbmxpbmU7b3ZlcmZsb3c6dmlzaWJsZTt2aXNpYmlsaXR5OnZpc2libGU7ZmlsbDpub25lO3N0cm9rZTojNjQ2NDY0O3N0cm9rZS13aWR0aDo0O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MTttYXJrZXI6bm9uZTtlbmFibGUtYmFja2dyb3VuZDphY2N1bXVsYXRlIiBpZD0icGF0aDM3NzkiIGN4PSI0My4wOTEyMTciIGN5PSIzOS41MzU1MyIgcj0iMjkuNjg2NzgxIiAvPg0KICAgIDxwYXRoIHN0eWxlPSJmaWxsOiM1ZDg4YjM7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlOiM2NDY0NjQ7c3Ryb2tlLXdpZHRoOjg7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gNjcuMTMyOTY0LDYzLjQ4OTA0MiBjIDE3LjgxMzMyNCwxOC4yMDY4NTEgMTcuODEzMzI0LDE4LjIwNjg1MSAxNy44MTMzMjQsMTguMjA2ODUxIiBpZD0icGF0aDM3ODEiIC8+DQogICAgPHBhdGggc3R5bGU9ImRpc3BsYXk6aW5saW5lO2ZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MTtzdHJva2U6bm9uZSIgZD0ibSA0Ny45ODM3NzYsMjQuODgwMzA5IDE0LjI4MjYzNCwxMy4zMDQzNyAtMTQuMDg2OTgyLDEzLjg5MTMyOSB6IiBpZD0icGF0aDM3NjIiIC8+DQogICAgPHBhdGggc3R5bGU9ImRpc3BsYXk6aW5saW5lO2ZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MTtzdHJva2U6bm9uZSIgZD0ibSAzNi4xNDY4MSwyNS4wNzU5NjIgLTE0LjI4MjY0LDEzLjMwNDM3IDE0LjA4Njk4LDEzLjg5MTMyOSB6IiBpZD0icGF0aDM3NjItMSIgLz4NCiAgPC9nPg0KPC9zdmc+"
              />
            </button>
            <button
              type="button"
              id="btnZoomIn"
              className="btn btn-default"
              data-controller="tooltip"
              title={`Zoom in (${Math.round(scale * 100)}%)`}
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Zoom in"
              onClick={onZoomIn}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgaWQ9InN2ZzIiIHZlcnNpb249IjEuMCIgdmlld0JveD0iMCAwIDk2IDk2Ij4NCiAgPGRlZnMgaWQ9ImRlZnM0IiAvPg0KICA8ZyBpZD0ibGF5ZXIzIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxjaXJjbGUgc3R5bGU9ImNvbG9yOiMwMDAwMDA7ZGlzcGxheTppbmxpbmU7b3ZlcmZsb3c6dmlzaWJsZTt2aXNpYmlsaXR5OnZpc2libGU7ZmlsbDpub25lO3N0cm9rZTojNjQ2NDY0O3N0cm9rZS13aWR0aDo0O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MTttYXJrZXI6bm9uZTtlbmFibGUtYmFja2dyb3VuZDphY2N1bXVsYXRlIiBpZD0icGF0aDM3NzkiIGN4PSI0My4wOTEyMTciIGN5PSIzOS41MzU1MyIgcj0iMjkuNjg2NzgxIiAvPg0KICAgIDxwYXRoIHN0eWxlPSJmaWxsOiM1ZDg4YjM7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlOiM2NDY0NjQ7c3Ryb2tlLXdpZHRoOjg7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gNjcuMTMyOTY0LDYzLjQ4OTA0MiBjIDE3LjgxMzMyNCwxOC4yMDY4NTEgMTcuODEzMzI0LDE4LjIwNjg1MSAxNy44MTMzMjQsMTguMjA2ODUxIiBpZD0icGF0aDM3ODEiIC8+DQogICAgPHBhdGggc3R5bGU9ImRpc3BsYXk6aW5saW5lO2ZpbGw6bm9uZTtzdHJva2U6IzJhODFkYTtzdHJva2Utd2lkdGg6Ny45OTk5OTk1MjtzdHJva2UtbGluZWNhcDpidXR0O3N0cm9rZS1saW5lam9pbjptaXRlcjtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiBkPSJtIDI4LDQwIGMgMzIsMCAzMiwwIDMyLDAiIGlkPSJwYXRoMzc4NSIgLz4NCiAgICA8cGF0aCBzdHlsZT0iZGlzcGxheTppbmxpbmU7ZmlsbDpub25lO3N0cm9rZTojMmE4MWRhO3N0cm9rZS13aWR0aDo4O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gNDMuOTE0MjQ0LDIzLjkzNzAyOSB2IDMyLjA2Mjk3MSIgaWQ9InBhdGgzNzkxIiAvPg0KICA8L2c+DQo8L3N2Zz4="
              />
            </button>
            <button
              type="button"
              id="btnZoomOut"
              className="btn btn-default"
              data-controller="tooltip"
              title="Zoom out"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Zoom out"
              onClick={onZoomOut}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgaWQ9InN2ZzIiIHZlcnNpb249IjEuMCIgdmlld0JveD0iMCAwIDk2IDk2Ij4NCiAgPGRlZnMgaWQ9ImRlZnM0IiAvPg0KICA8ZyBpZD0ibGF5ZXIzIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxjaXJjbGUgc3R5bGU9ImNvbG9yOiMwMDAwMDA7ZGlzcGxheTppbmxpbmU7b3ZlcmZsb3c6dmlzaWJsZTt2aXNpYmlsaXR5OnZpc2libGU7ZmlsbDpub25lO3N0cm9rZTojNjQ2NDY0O3N0cm9rZS13aWR0aDo0O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1kYXNob2Zmc2V0OjA7c3Ryb2tlLW9wYWNpdHk6MTttYXJrZXI6bm9uZTtlbmFibGUtYmFja2dyb3VuZDphY2N1bXVsYXRlIiBpZD0icGF0aDM3NzkiIGN4PSI0My4wOTEyMTciIGN5PSIzOS41MzU1MyIgcj0iMjkuNjg2NzgxIiAvPg0KICAgIDxwYXRoIHN0eWxlPSJmaWxsOiM1ZDg4YjM7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlOiM2NDY0NjQ7c3Ryb2tlLXdpZHRoOjg7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gNjcuMTMyOTY0LDYzLjQ4OTA0MiBjIDE3LjgxMzMyNCwxOC4yMDY4NTEgMTcuODEzMzI0LDE4LjIwNjg1MSAxNy44MTMzMjQsMTguMjA2ODUxIiBpZD0icGF0aDM3ODEiIC8+DQogICAgPHBhdGggc3R5bGU9ImRpc3BsYXk6aW5saW5lO2ZpbGw6bm9uZTtzdHJva2U6IzJhODFkYTtzdHJva2Utd2lkdGg6Ny45OTk5OTk1MjtzdHJva2UtbGluZWNhcDpidXR0O3N0cm9rZS1saW5lam9pbjptaXRlcjtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiBkPSJtIDI4LDQwIGMgMzIsMCAzMiwwIDMyLDAiIGlkPSJwYXRoMzc4NSIgLz4NCiAgPC9nPg0KPC9zdmc+"
              />
            </button>
          </div>
          <div className="btn-group btn-group-sm">
            <select
              id="cboProfileSelector"
              className="form-control form-control-sm"
              value={selectedProfile}
              onChange={(event) => {
                onProfileChange(event.target.value);
              }}
            >
              <option value="559347ca-c012-4e50-b8a1-0ee43c143109">
                Default
              </option>
              <option value="391a6bf9-0595-46c0-bed2-b9297d115421">
                Showcase
              </option>
              <option value="70a452d1-a71b-4fb7-a3c7-361aaf129f47">
                1 Effectiveness
              </option>
              <option value="6aaeddc0-29f8-43a4-9b5f-6cd104ee0664">
                2 Eff. + Barrier type
              </option>
              <option value="685e6596-3a61-40c1-b9fd-c1750dd67f29">
                3 Eff. + Barrier type + Accountable
              </option>
              <option value="11a8d89a-0c60-4e9e-a2d6-45ca0c438aa7">
                4 Barrier data + Activities
              </option>
              <option value="37c3e25b-8058-4902-9f57-d0245404f92f">
                5 Barrier data + Activities + Actions
              </option>
              <option value="f529c8f9-2368-4714-9db1-0da1533423aa">
                6 5 + Criticality + Document links
              </option>
              <option value="d316333c-c558-4de2-bebd-4a8335c06abd">
                7 6 + Frequency
              </option>
              <option value="0e3df750-f60e-4ce6-8636-c8a78272ec0a">
                8 Audits
              </option>
              <option value="bef4b02b-4280-4df6-b9bd-59e269b51181">
                9 BowTieXL
              </option>
            </select>
          </div>
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              id="btnExp1"
              className={getExpansionButtonClassName(1)}
              data-controller="tooltip"
              title="Set expansion level 1"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Set expansion level 1"
              onClick={() => {
                onSelectExpansionLevel(1);
              }}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDk2IDk2IiBpZD0ic3ZnMiIgdmVyc2lvbj0iMS4wIj4NCiAgPGRlZnMgaWQ9ImRlZnM0Ij4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDIwNCI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojYWJmZjhlO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQyMDYiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQyMDgiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDE2MiI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojMzM5YzAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojNzNmZjQ4O3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQxNjYiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDExNSIgeDE9IjQ3LjkxNjYxMSIgeTE9IjgzLjMyNzgzNSIgeDI9IjQ3LjkxNjYxMSIgeTI9IjE0LjI3ODM0MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4NC4wNjE2NzYiIHgyPSI0Ny43NTMyODQiIHkyPSIxMS43Mjk0OTgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyLTEiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgtOCIgeDE9IjQ4LjEwNDQxMiIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3Ljc1MzI4NCIgeTI9IjExLjcyOTQ5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IGlkPSJsaW5lYXJHcmFkaWVudDQxNjItMSI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQtMiIgLz4NCiAgICAgIDxzdG9wIHN0eWxlPSJzdG9wLWNvbG9yOiNhYmZmOGU7c3RvcC1vcGFjaXR5OjE7IiBvZmZzZXQ9IjEiIGlkPSJzdG9wNDE2Ni0xIiAvPg0KICAgIDwvbGluZWFyR3JhZGllbnQ+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMTAiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My4wMDgzMDEiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMS43MTU2NjIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyIiBpZD0ibGluZWFyR3JhZGllbnQ0MjE4IiB4MT0iNDguNjQ3MDE4IiB5MT0iODMuNjU0NzE2IiB4Mj0iNDguNjQ3MDE4IiB5Mj0iMTUuNTE3OTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgLz4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDIyNiIgeDE9IjQ3LjQwMjE1NyIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3LjQwMjE1NyIgeTI9IjEzLjQ4NDI2MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMzQiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My43MTA1NDgiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMi40MzA4ODciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICA8L2RlZnM+DQogIDxnIGlkPSJsYXllcjMiIHN0eWxlPSJkaXNwbGF5OmlubGluZSI+DQogICAgPHJlY3Qgc3R5bGU9ImNvbG9yOiMwMDAwMDA7ZGlzcGxheTppbmxpbmU7b3ZlcmZsb3c6dmlzaWJsZTt2aXNpYmlsaXR5OnZpc2libGU7ZmlsbDp1cmwoI2xpbmVhckdyYWRpZW50NDExNSk7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjkuODg1MDAwMjM7bWFya2VyOm5vbmU7ZW5hYmxlLWJhY2tncm91bmQ6YWNjdW11bGF0ZSIgaWQ9InJlY3QzODI4IiB3aWR0aD0iNjMuOTc3NDUxIiBoZWlnaHQ9IjEyIiB4PSIxNiIgeT0iNzIiIC8+DQogICAgPHRleHQgeG1sOnNwYWNlPSJwcmVzZXJ2ZSIgc3R5bGU9ImZvbnQtc3R5bGU6bm9ybWFsO2ZvbnQtdmFyaWFudDpub3JtYWw7Zm9udC13ZWlnaHQ6Ym9sZDtmb250LXN0cmV0Y2g6bm9ybWFsO2xpbmUtaGVpZ2h0OjAlO2ZvbnQtZmFtaWx5OidDb3VyaWVyIE5ldyc7LWlua3NjYXBlLWZvbnQtc3BlY2lmaWNhdGlvbjonQ291cmllciBOZXcgQm9sZCc7bGV0dGVyLXNwYWNpbmc6MHB4O3dvcmQtc3BhY2luZzowcHg7ZGlzcGxheTppbmxpbmU7ZmlsbDojMDAwMDAwO2ZpbGwtb3BhY2l0eToxO3N0cm9rZTpub25lIiB4PSI0Mi4yMTE5ODciIHk9IjU0LjgxMzI0NCIgaWQ9InRleHQzODk4IiB0cmFuc2Zvcm09InNjYWxlKDAuODc3NTk4NzQsMS4xMzk0NzI5KSI+DQogICAgICA8dHNwYW4gaWQ9InRzcGFuMzkwMCIgeD0iNDIuMjExOTg3IiB5PSI1NC44MTMyNDQiIHN0eWxlPSJmb250LXNpemU6NDkuMTQ1NTI2ODlweDtsaW5lLWhlaWdodDoxLjI1Ij4xPC90c3Bhbj4NCiAgICA8L3RleHQ+DQogIDwvZz4NCjwvc3ZnPg=="
              />
            </button>
            <button
              type="button"
              id="btnExp2"
              className={getExpansionButtonClassName(2)}
              data-controller="tooltip"
              title="Set expansion level 2"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Set expansion level 2"
              onClick={() => {
                onSelectExpansionLevel(2);
              }}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDk2IDk2IiBpZD0ic3ZnMiIgdmVyc2lvbj0iMS4wIj4NCiAgPGRlZnMgaWQ9ImRlZnM0Ij4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDIwNCI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojYWJmZjhlO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQyMDYiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQyMDgiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDE2MiI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojMzM5YzAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojNzNmZjQ4O3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQxNjYiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDExNSIgeDE9IjQ3LjkxNjYxMSIgeTE9IjgzLjMyNzgzNSIgeDI9IjQ3LjkxNjYxMSIgeTI9IjE0LjI3ODM0MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4NC4wNjE2NzYiIHgyPSI0Ny43NTMyODQiIHkyPSIxMS43Mjk0OTgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyLTEiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgtOCIgeDE9IjQ4LjEwNDQxMiIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3Ljc1MzI4NCIgeTI9IjExLjcyOTQ5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IGlkPSJsaW5lYXJHcmFkaWVudDQxNjItMSI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQtMiIgLz4NCiAgICAgIDxzdG9wIHN0eWxlPSJzdG9wLWNvbG9yOiNhYmZmOGU7c3RvcC1vcGFjaXR5OjE7IiBvZmZzZXQ9IjEiIGlkPSJzdG9wNDE2Ni0xIiAvPg0KICAgIDwvbGluZWFyR3JhZGllbnQ+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMTAiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My4wMDgzMDEiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMS43MTU2NjIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyIiBpZD0ibGluZWFyR3JhZGllbnQ0MjE4IiB4MT0iNDguNjQ3MDE4IiB5MT0iODMuNjU0NzE2IiB4Mj0iNDguNjQ3MDE4IiB5Mj0iMTUuNTE3OTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgLz4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDIyNiIgeDE9IjQ3LjQwMjE1NyIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3LjQwMjE1NyIgeTI9IjEzLjQ4NDI2MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMzQiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My43MTA1NDgiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMi40MzA4ODciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICA8L2RlZnM+DQogIDxnIGlkPSJsYXllcjkiIHN0eWxlPSJkaXNwbGF5OmlubGluZSI+DQogICAgPHJlY3Qgc3R5bGU9ImNvbG9yOiMwMDAwMDA7ZGlzcGxheTppbmxpbmU7b3ZlcmZsb3c6dmlzaWJsZTt2aXNpYmlsaXR5OnZpc2libGU7ZmlsbDp1cmwoI2xpbmVhckdyYWRpZW50NDIzNCk7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOmV2ZW5vZGQ7c3Ryb2tlOm5vbmU7c3Ryb2tlLXdpZHRoOjkuODg1MDAwMjM7bWFya2VyOm5vbmU7ZW5hYmxlLWJhY2tncm91bmQ6YWNjdW11bGF0ZSIgaWQ9InJlY3QzODI4LTEiIHdpZHRoPSI2NC4xNTA5NzgiIGhlaWdodD0iMjMuODcwOTExIiB4PSIxNS45MTYzOTUiIHk9IjYwLjA0NTQ3OSIgLz4NCiAgICA8dGV4dCB4bWw6c3BhY2U9InByZXNlcnZlIiBzdHlsZT0iZm9udC1zdHlsZTpub3JtYWw7Zm9udC12YXJpYW50Om5vcm1hbDtmb250LXdlaWdodDpib2xkO2ZvbnQtc3RyZXRjaDpub3JtYWw7bGluZS1oZWlnaHQ6MCU7Zm9udC1mYW1pbHk6J0NvdXJpZXIgTmV3JzstaW5rc2NhcGUtZm9udC1zcGVjaWZpY2F0aW9uOidDb3VyaWVyIE5ldyBCb2xkJztsZXR0ZXItc3BhY2luZzowcHg7d29yZC1zcGFjaW5nOjBweDtkaXNwbGF5OmlubGluZTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlOm5vbmUiIHg9IjM1LjM3NjYyOSIgeT0iNTkuMTE0MDQ0IiBpZD0idGV4dDM4OTgtNCIgdHJhbnNmb3JtPSJzY2FsZSgwLjkzNjA4ODg1LDEuMDY4Mjc0NykiPg0KICAgICAgPHRzcGFuIGlkPSJ0c3BhbjM5MDAtOCIgeD0iMzUuMzc2NjI5IiB5PSI1OS4xMTQwNDQiIHN0eWxlPSJmb250LXNpemU6NTIuNDIwOTc0NzNweDtsaW5lLWhlaWdodDoxLjI1Ij4yPC90c3Bhbj4NCiAgICA8L3RleHQ+DQogIDwvZz4NCjwvc3ZnPg=="
              />
            </button>
            <button
              type="button"
              id="btnExp3"
              className={getExpansionButtonClassName(3)}
              data-controller="tooltip"
              title="Set expansion level 3"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Set expansion level 3"
              onClick={() => {
                onSelectExpansionLevel(3);
              }}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDk2IDk2IiBpZD0ic3ZnMiIgdmVyc2lvbj0iMS4wIj4NCiAgPGRlZnMgaWQ9ImRlZnM0Ij4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDIwNCI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojYWJmZjhlO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQyMDYiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQyMDgiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDE2MiI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojMzM5YzAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojNzNmZjQ4O3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQxNjYiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDExNSIgeDE9IjQ3LjkxNjYxMSIgeTE9IjgzLjMyNzgzNSIgeDI9IjQ3LjkxNjYxMSIgeTI9IjE0LjI3ODM0MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4NC4wNjE2NzYiIHgyPSI0Ny43NTMyODQiIHkyPSIxMS43Mjk0OTgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyLTEiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgtOCIgeDE9IjQ4LjEwNDQxMiIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3Ljc1MzI4NCIgeTI9IjExLjcyOTQ5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IGlkPSJsaW5lYXJHcmFkaWVudDQxNjItMSI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQtMiIgLz4NCiAgICAgIDxzdG9wIHN0eWxlPSJzdG9wLWNvbG9yOiNhYmZmOGU7c3RvcC1vcGFjaXR5OjE7IiBvZmZzZXQ9IjEiIGlkPSJzdG9wNDE2Ni0xIiAvPg0KICAgIDwvbGluZWFyR3JhZGllbnQ+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMTAiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My4wMDgzMDEiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMS43MTU2NjIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyIiBpZD0ibGluZWFyR3JhZGllbnQ0MjE4IiB4MT0iNDguNjQ3MDE4IiB5MT0iODMuNjU0NzE2IiB4Mj0iNDguNjQ3MDE4IiB5Mj0iMTUuNTE3OTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgLz4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDIyNiIgeDE9IjQ3LjQwMjE1NyIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3LjQwMjE1NyIgeTI9IjEzLjQ4NDI2MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMzQiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My43MTA1NDgiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMi40MzA4ODciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICA8L2RlZnM+DQogIDxnIGlkPSJsYXllcjEwIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxyZWN0IHN0eWxlPSJjb2xvcjojMDAwMDAwO2Rpc3BsYXk6aW5saW5lO292ZXJmbG93OnZpc2libGU7dmlzaWJpbGl0eTp2aXNpYmxlO2ZpbGw6dXJsKCNsaW5lYXJHcmFkaWVudDQyMjYpO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDo5Ljg4NTAwMDIzO21hcmtlcjpub25lO2VuYWJsZS1iYWNrZ3JvdW5kOmFjY3VtdWxhdGUiIGlkPSJyZWN0MzgyOC0xLTciIHdpZHRoPSI2NC4wMTg2MDgiIGhlaWdodD0iMzYuMDkwOTY1IiB4PSIxNS45NzcwMzkiIHk9IjQ4LjEyMTI4NCIgLz4NCiAgICA8dGV4dCB4bWw6c3BhY2U9InByZXNlcnZlIiBzdHlsZT0iZm9udC1zdHlsZTpub3JtYWw7Zm9udC12YXJpYW50Om5vcm1hbDtmb250LXdlaWdodDpib2xkO2ZvbnQtc3RyZXRjaDpub3JtYWw7bGluZS1oZWlnaHQ6MCU7Zm9udC1mYW1pbHk6J0NvdXJpZXIgTmV3JzstaW5rc2NhcGUtZm9udC1zcGVjaWZpY2F0aW9uOidDb3VyaWVyIE5ldyBCb2xkJztsZXR0ZXItc3BhY2luZzowcHg7d29yZC1zcGFjaW5nOjBweDtkaXNwbGF5OmlubGluZTtmaWxsOiMwMDAwMDA7ZmlsbC1vcGFjaXR5OjE7c3Ryb2tlOm5vbmUiIHg9IjM0Ljg2OTY5NCIgeT0iNTkuNjQzNDYzIiBpZD0idGV4dDM4OTgtNC04IiB0cmFuc2Zvcm09InNjYWxlKDAuOTQ3OTUyMTUsMS4wNTQ5MDU2KSI+DQogICAgICA8dHNwYW4gaWQ9InRzcGFuMzkwMC04LTIiIHg9IjM0Ljg2OTY5NCIgeT0iNTkuNjQzNDYzIiBzdHlsZT0iZm9udC1zaXplOjU1LjA5NDY5NjA0cHg7bGluZS1oZWlnaHQ6MS4yNSI+MzwvdHNwYW4+DQogICAgPC90ZXh0Pg0KICA8L2c+DQo8L3N2Zz4="
              />
            </button>
            <button
              type="button"
              id="btnExp4"
              className={getExpansionButtonClassName(4)}
              data-controller="tooltip"
              title="Set expansion level 4"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Set expansion level 4"
              onClick={() => {
                onSelectExpansionLevel(4);
              }}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDk2IDk2IiBpZD0ic3ZnMiIgdmVyc2lvbj0iMS4wIj4NCiAgPGRlZnMgaWQ9ImRlZnM0Ij4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDIwNCI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojYWJmZjhlO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQyMDYiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQyMDgiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDE2MiI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojMzM5YzAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojNzNmZjQ4O3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQxNjYiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDExNSIgeDE9IjQ3LjkxNjYxMSIgeTE9IjgzLjMyNzgzNSIgeDI9IjQ3LjkxNjYxMSIgeTI9IjE0LjI3ODM0MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4NC4wNjE2NzYiIHgyPSI0Ny43NTMyODQiIHkyPSIxMS43Mjk0OTgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyLTEiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgtOCIgeDE9IjQ4LjEwNDQxMiIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3Ljc1MzI4NCIgeTI9IjExLjcyOTQ5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IGlkPSJsaW5lYXJHcmFkaWVudDQxNjItMSI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQtMiIgLz4NCiAgICAgIDxzdG9wIHN0eWxlPSJzdG9wLWNvbG9yOiNhYmZmOGU7c3RvcC1vcGFjaXR5OjE7IiBvZmZzZXQ9IjEiIGlkPSJzdG9wNDE2Ni0xIiAvPg0KICAgIDwvbGluZWFyR3JhZGllbnQ+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMTAiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My4wMDgzMDEiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMS43MTU2NjIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyIiBpZD0ibGluZWFyR3JhZGllbnQ0MjE4IiB4MT0iNDguNjQ3MDE4IiB5MT0iODMuNjU0NzE2IiB4Mj0iNDguNjQ3MDE4IiB5Mj0iMTUuNTE3OTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgLz4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDIyNiIgeDE9IjQ3LjQwMjE1NyIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3LjQwMjE1NyIgeTI9IjEzLjQ4NDI2MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMzQiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My43MTA1NDgiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMi40MzA4ODciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICA8L2RlZnM+DQogIDxnIGlkPSJsYXllcjExIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxyZWN0IHN0eWxlPSJjb2xvcjojMDAwMDAwO2Rpc3BsYXk6aW5saW5lO292ZXJmbG93OnZpc2libGU7dmlzaWJpbGl0eTp2aXNpYmxlO2ZpbGw6dXJsKCNsaW5lYXJHcmFkaWVudDQyMTgpO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDo5Ljg4NTAwMDIzO21hcmtlcjpub25lO2VuYWJsZS1iYWNrZ3JvdW5kOmFjY3VtdWxhdGUiIGlkPSJyZWN0MzgyOC0xLTctNCIgd2lkdGg9IjY0LjAxNzQ0MSIgaGVpZ2h0PSI0OC4xMzY0NDgiIHg9IjE1Ljk5MjIwMSIgeT0iMzYuMDUyODQxIiAvPg0KICAgIDx0ZXh0IHhtbDpzcGFjZT0icHJlc2VydmUiIHN0eWxlPSJmb250LXN0eWxlOm5vcm1hbDtmb250LXZhcmlhbnQ6bm9ybWFsO2ZvbnQtd2VpZ2h0OmJvbGQ7Zm9udC1zdHJldGNoOm5vcm1hbDtsaW5lLWhlaWdodDowJTtmb250LWZhbWlseTonQ291cmllciBOZXcnOy1pbmtzY2FwZS1mb250LXNwZWNpZmljYXRpb246J0NvdXJpZXIgTmV3IEJvbGQnO2xldHRlci1zcGFjaW5nOjBweDt3b3JkLXNwYWNpbmc6MHB4O2Rpc3BsYXk6aW5saW5lO2ZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MTtzdHJva2U6bm9uZSIgeD0iMzMuMDQ3NzQ1IiB5PSI2My4zNTMzMjEiIGlkPSJ0ZXh0Mzg5OC00LTgtNCI+DQogICAgICA8dHNwYW4gaWQ9InRzcGFuMzkwMC04LTItNSIgeD0iMzMuMDQ3NzQ1IiB5PSI2My4zNTMzMjEiIHN0eWxlPSJmb250LXNpemU6NTZweDtsaW5lLWhlaWdodDoxLjI1Ij40PC90c3Bhbj4NCiAgICA8L3RleHQ+DQogIDwvZz4NCjwvc3ZnPg=="
              />
            </button>
            <button
              type="button"
              id="btnExp5"
              className={getExpansionButtonClassName(5)}
              data-controller="tooltip"
              title="Set expansion level 5"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Set expansion level 5"
              onClick={() => {
                onSelectExpansionLevel(5);
              }}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDk2IDk2IiBpZD0ic3ZnMiIgdmVyc2lvbj0iMS4wIj4NCiAgPGRlZnMgaWQ9ImRlZnM0Ij4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDIwNCI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojYWJmZjhlO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQyMDYiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQyMDgiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDE2MiI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojMzM5YzAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojNzNmZjQ4O3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQxNjYiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDExNSIgeDE9IjQ3LjkxNjYxMSIgeTE9IjgzLjMyNzgzNSIgeDI9IjQ3LjkxNjYxMSIgeTI9IjE0LjI3ODM0MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4NC4wNjE2NzYiIHgyPSI0Ny43NTMyODQiIHkyPSIxMS43Mjk0OTgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyLTEiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgtOCIgeDE9IjQ4LjEwNDQxMiIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3Ljc1MzI4NCIgeTI9IjExLjcyOTQ5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IGlkPSJsaW5lYXJHcmFkaWVudDQxNjItMSI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQtMiIgLz4NCiAgICAgIDxzdG9wIHN0eWxlPSJzdG9wLWNvbG9yOiNhYmZmOGU7c3RvcC1vcGFjaXR5OjE7IiBvZmZzZXQ9IjEiIGlkPSJzdG9wNDE2Ni0xIiAvPg0KICAgIDwvbGluZWFyR3JhZGllbnQ+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMTAiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My4wMDgzMDEiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMS43MTU2NjIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyIiBpZD0ibGluZWFyR3JhZGllbnQ0MjE4IiB4MT0iNDguNjQ3MDE4IiB5MT0iODMuNjU0NzE2IiB4Mj0iNDguNjQ3MDE4IiB5Mj0iMTUuNTE3OTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgLz4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDIyNiIgeDE9IjQ3LjQwMjE1NyIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3LjQwMjE1NyIgeTI9IjEzLjQ4NDI2MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMzQiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My43MTA1NDgiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMi40MzA4ODciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICA8L2RlZnM+DQogIDxnIGlkPSJsYXllcjEyIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxyZWN0IHN0eWxlPSJjb2xvcjojMDAwMDAwO2Rpc3BsYXk6aW5saW5lO292ZXJmbG93OnZpc2libGU7dmlzaWJpbGl0eTp2aXNpYmxlO2ZpbGw6dXJsKCNsaW5lYXJHcmFkaWVudDQyMTApO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDo5Ljg4NTAwMDIzO21hcmtlcjpub25lO2VuYWJsZS1iYWNrZ3JvdW5kOmFjY3VtdWxhdGUiIGlkPSJyZWN0MzgyOC0xLTctMCIgd2lkdGg9IjY0LjE1NTY5MyIgaGVpZ2h0PSI1OS44MzI3ODciIHg9IjE1Ljg3ODI3MiIgeT0iMjQuMjQyNTczIiAvPg0KICAgIDx0ZXh0IHhtbDpzcGFjZT0icHJlc2VydmUiIHN0eWxlPSJmb250LXN0eWxlOm5vcm1hbDtmb250LXZhcmlhbnQ6bm9ybWFsO2ZvbnQtd2VpZ2h0OmJvbGQ7Zm9udC1zdHJldGNoOm5vcm1hbDtsaW5lLWhlaWdodDowJTtmb250LWZhbWlseTonQ291cmllciBOZXcnOy1pbmtzY2FwZS1mb250LXNwZWNpZmljYXRpb246J0NvdXJpZXIgTmV3IEJvbGQnO2xldHRlci1zcGFjaW5nOjBweDt3b3JkLXNwYWNpbmc6MHB4O2Rpc3BsYXk6aW5saW5lO2ZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MTtzdHJva2U6bm9uZSIgeD0iMzQuODA4NjkzIiB5PSI1OS4wNzc0MTIiIGlkPSJ0ZXh0Mzg5OC00LTgtNC0xIiB0cmFuc2Zvcm09InNjYWxlKDAuOTQ0NzQ0NDUsMS4wNTg0ODczKSI+DQogICAgICA8dHNwYW4gaWQ9InRzcGFuMzkwMC04LTItNS01IiB4PSIzNC44MDg2OTMiIHk9IjU5LjA3NzQxMiIgc3R5bGU9ImZvbnQtc2l6ZTo1Mi45MDU2ODkyNHB4O2xpbmUtaGVpZ2h0OjEuMjUiPjU8L3RzcGFuPg0KICAgIDwvdGV4dD4NCiAgPC9nPg0KPC9zdmc+"
              />
            </button>
            <button
              type="button"
              id="btnExp6"
              className={getExpansionButtonClassName(6)}
              data-controller="tooltip"
              title="Set expansion level 6"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Set expansion level 6"
              onClick={() => {
                onSelectExpansionLevel(6);
              }}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDk2IDk2IiBpZD0ic3ZnMiIgdmVyc2lvbj0iMS4wIj4NCiAgPGRlZnMgaWQ9ImRlZnM0Ij4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDIwNCI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojYWJmZjhlO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQyMDYiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQyMDgiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImxpbmVhckdyYWRpZW50NDE2MiI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojMzM5YzAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQiIC8+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojNzNmZjQ4O3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIxIiBpZD0ic3RvcDQxNjYiIC8+DQogICAgPC9saW5lYXJHcmFkaWVudD4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDExNSIgeDE9IjQ3LjkxNjYxMSIgeTE9IjgzLjMyNzgzNSIgeDI9IjQ3LjkxNjYxMSIgeTI9IjE0LjI3ODM0MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4NC4wNjE2NzYiIHgyPSI0Ny43NTMyODQiIHkyPSIxMS43Mjk0OTgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyLTEiIGlkPSJsaW5lYXJHcmFkaWVudDQxNjgtOCIgeDE9IjQ4LjEwNDQxMiIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3Ljc1MzI4NCIgeTI9IjExLjcyOTQ5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IGlkPSJsaW5lYXJHcmFkaWVudDQxNjItMSI+DQogICAgICA8c3RvcCBzdHlsZT0ic3RvcC1jb2xvcjojM2RiOTAwO3N0b3Atb3BhY2l0eToxOyIgb2Zmc2V0PSIwIiBpZD0ic3RvcDQxNjQtMiIgLz4NCiAgICAgIDxzdG9wIHN0eWxlPSJzdG9wLWNvbG9yOiNhYmZmOGU7c3RvcC1vcGFjaXR5OjE7IiBvZmZzZXQ9IjEiIGlkPSJzdG9wNDE2Ni0xIiAvPg0KICAgIDwvbGluZWFyR3JhZGllbnQ+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMTAiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My4wMDgzMDEiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMS43MTU2NjIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICAgIDxsaW5lYXJHcmFkaWVudCB4bGluazpocmVmPSIjbGluZWFyR3JhZGllbnQ0MTYyIiBpZD0ibGluZWFyR3JhZGllbnQ0MjE4IiB4MT0iNDguNjQ3MDE4IiB5MT0iODMuNjU0NzE2IiB4Mj0iNDguNjQ3MDE4IiB5Mj0iMTUuNTE3OTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgLz4NCiAgICA8bGluZWFyR3JhZGllbnQgeGxpbms6aHJlZj0iI2xpbmVhckdyYWRpZW50NDE2MiIgaWQ9ImxpbmVhckdyYWRpZW50NDIyNiIgeDE9IjQ3LjQwMjE1NyIgeTE9Ijg0LjA2MTY3NiIgeDI9IjQ3LjQwMjE1NyIgeTI9IjEzLjQ4NDI2MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIC8+DQogICAgPGxpbmVhckdyYWRpZW50IHhsaW5rOmhyZWY9IiNsaW5lYXJHcmFkaWVudDQxNjIiIGlkPSJsaW5lYXJHcmFkaWVudDQyMzQiIHgxPSI0OC4xMDQ0MTIiIHkxPSI4My43MTA1NDgiIHgyPSI0OC4xMDQ0MTIiIHkyPSIxMi40MzA4ODciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiAvPg0KICA8L2RlZnM+DQogIDxnIGlkPSJsYXllcjEzIiBzdHlsZT0iZGlzcGxheTppbmxpbmUiPg0KICAgIDxyZWN0IHN0eWxlPSJjb2xvcjojMDAwMDAwO2Rpc3BsYXk6aW5saW5lO292ZXJmbG93OnZpc2libGU7dmlzaWJpbGl0eTp2aXNpYmxlO2ZpbGw6dXJsKCNsaW5lYXJHcmFkaWVudDQxNjgpO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lO3N0cm9rZS13aWR0aDo5Ljg4NTAwMDIzO21hcmtlcjpub25lO2VuYWJsZS1iYWNrZ3JvdW5kOmFjY3VtdWxhdGUiIGlkPSJyZWN0MzgyOC0xLTctOSIgd2lkdGg9IjY0LjE1NTY5MyIgaGVpZ2h0PSI3Mi4wNTI4NDEiIHg9IjE1Ljk5MjIwMSIgeT0iMTEuOTc3MDMzIiAvPg0KICAgIDx0ZXh0IHhtbDpzcGFjZT0icHJlc2VydmUiIHN0eWxlPSJmb250LXN0eWxlOm5vcm1hbDtmb250LXZhcmlhbnQ6bm9ybWFsO2ZvbnQtd2VpZ2h0OmJvbGQ7Zm9udC1zdHJldGNoOm5vcm1hbDtsaW5lLWhlaWdodDowJTtmb250LWZhbWlseTonQ291cmllciBOZXcnOy1pbmtzY2FwZS1mb250LXNwZWNpZmljYXRpb246J0NvdXJpZXIgTmV3IEJvbGQnO2xldHRlci1zcGFjaW5nOjBweDt3b3JkLXNwYWNpbmc6MHB4O2Rpc3BsYXk6aW5saW5lO2ZpbGw6IzAwMDAwMDtmaWxsLW9wYWNpdHk6MTtzdHJva2U6bm9uZSIgeD0iMzUuNTA4NzI0IiB5PSI1OS4zMDE5OTEiIGlkPSJ0ZXh0Mzg5OC00LTgtNC0xLTYiIHRyYW5zZm9ybT0ic2NhbGUoMC45NDgzMzU4OSwxLjA1NDQ3ODcpIj4NCiAgICAgIDx0c3BhbiBpZD0idHNwYW4zOTAwLTgtMi01LTUtMCIgeD0iMzUuNTA4NzI0IiB5PSI1OS4zMDE5OTEiIHN0eWxlPSJmb250LXNpemU6NTMuMTA2ODA3NzFweDtsaW5lLWhlaWdodDoxLjI1Ij42PC90c3Bhbj4NCiAgICA8L3RleHQ+DQogIDwvZz4NCjwvc3ZnPg=="
              />
            </button>
          </div>
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              id="btnSave"
              className="btn btn-default"
              data-controller="tooltip"
              title="Save image"
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label="Save image"
              onClick={onSaveImage}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiB2aWV3Qm94PSIwIDAgOTYgOTYiIGlkPSJzdmcyIiB2ZXJzaW9uPSIxLjAiPg0KICA8Zz4NCiAgICA8cGF0aCBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojNGQ0ZDRkO3N0cm9rZS13aWR0aDo0O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gMTMuOTksMTMuOTkgaCA3MS44NiB2IDcyLjAxIGggLTU5Ljg4IGwgLTExLjk4LC0xMiB6IiBpZD0icGF0aDgyNiIgLz4NCiAgICA8cGF0aCBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojNGQ0ZDRkO3N0cm9rZS13aWR0aDo0O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gMjkuOTQsMTMuODMgdiAyOC4xMyBoIDQwLjIxIHYgLTI4LjIzIiBpZD0icGF0aDgzMCIgLz4NCiAgICA8cGF0aCBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojNGQ0ZDRkO3N0cm9rZS13aWR0aDo0O3N0cm9rZS1saW5lY2FwOmJ1dHQ7c3Ryb2tlLWxpbmVqb2luOm1pdGVyO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIGQ9Im0gMzMuOTksODUuNjUgdiAtMjMuODQgaCAzMi4yMSB2IDIzLjg0IiBpZD0icGF0aDgzMiIgLz4NCiAgPC9nPg0KPC9zdmc+"
              />
            </button>
          </div>
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              id="btnZoomFull"
              className="btn btn-default"
              data-controller="tooltip"
              title={isFullscreen ? "Exit full screen" : "Full screen"}
              data-tooltip-placement-value="bottom"
              data-tooltip-container-value="#diagramAndToolBar"
              aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
              onClick={onToggleFullscreen}
            >
              <img
                alt=""
                className="img-but"
                src="data:image/svg+xml;base64,77u/PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8c3ZnIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiB2aWV3Qm94PSIwIDAgOTYgOTYiIHZlcnNpb249IjEuMSIgaWQ9InN2ZzgiPg0KICA8ZGVmcyBpZD0iZGVmczIiIC8+DQogIDxnIGlkPSJsYXllcjEiIHRyYW5zZm9ybT0ibWF0cml4KDAuNzM0OTMzLDAsMCwwLjczNDkyNzQzLDEyLjcxNjYyOSwtMTg2Ljg3NzEpIiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEuMzYwNjczMzEiPg0KICAgIDxnIGlkPSJnNDY1MyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNDQ2NDI4NTcsLTAuNDkxMDcxNDMpIiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEuMzYwNjczMzEiPg0KICAgICAgPHBhdGggaWQ9InBhdGg0NDg1IiBkPSJtIDI0LjUsMjc0LjEgaCAtMjIgdiAyMyIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzAwMDAwMDtzdHJva2Utd2lkdGg6NS40NDI2OTMyMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgLz4NCiAgICAgIDxwYXRoIGlkPSJwYXRoNDQ4NyIgZD0ibSAyLjQzNzUxMDgsMjc0LjExNzg0IDI5LjM5MjgzNjIsMjkuNDU1NCIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzAwMDAwMDtzdHJva2Utd2lkdGg6NS40NDI2OTMyMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgLz4NCiAgICA8L2c+DQogICAgPGcgaWQ9Imc0NjYxIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLjQ0NjQyODU3LC0wLjQ5MTA3MTQzKSIgc3R5bGU9InN0cm9rZS13aWR0aDoxLjM2MDY3MzMxIj4NCiAgICAgIDxwYXRoIGlkPSJwYXRoNDQ4NS00IiBkPSJtIDcxLjU2NDkzNSwyNzQuMTAxMzEgaCAyMiB2IDIzIiBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMDAwMDAwO3N0cm9rZS13aWR0aDo1LjQ0MjY5MzIzO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiAvPg0KICAgICAgPHBhdGggaWQ9InBhdGg0NDg3LTAiIGQ9Im0gOTMuNDA0MjEsMjc0LjE2Mzc5IC0yOS4zOTI4MzYsMjkuNDU1NCIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzAwMDAwMDtzdHJva2Utd2lkdGg6NS40NDI2OTMyMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgLz4NCiAgICA8L2c+DQogICAgPGcgaWQ9Imc0NjY1IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLjQ5MTA3MTQzLDAuNTM1NzE0MjgpIiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEuMzYwNjczMzEiPg0KICAgICAgPHBhdGggaWQ9InBhdGg0NDg1LTQtOSIgZD0ibSA5My40NTg0MzksMzQzLjA3Njc3IHYgMjIgaCAtMjMiIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMwMDAwMDA7c3Ryb2tlLXdpZHRoOjUuNDQyNjkzMjM7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjQ7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiIC8+DQogICAgICA8cGF0aCBpZD0icGF0aDQ0ODctMC0yIiBkPSJtIDkzLjM5NTk1OSwzNjQuOTE2MDQgLTI5LjQ1NTQsLTI5LjM5MjgzIiBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMDAwMDAwO3N0cm9rZS13aWR0aDo1LjQ0MjY5MzIzO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDo0O3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIiAvPg0KICAgIDwvZz4NCiAgICA8ZyBpZD0iZzQ2NTciIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0wLjU4MDM1NzE0LDAuNTM1NzE0MjgpIiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEuMzYwNjczMzEiPg0KICAgICAgPHBhdGggaWQ9InBhdGg0NDg1LTQtOS05IiBkPSJtIDIuNTE5MjksMzQzLjA5OTA4IHYgMjIgaCAyMyIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzAwMDAwMDtzdHJva2Utd2lkdGg6NS40NDI2OTMyMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgLz4NCiAgICAgIDxwYXRoIGlkPSJwYXRoNDQ4Ny0wLTItMSIgZD0ibSAyLjU4MTc3LDM2NC45MzgzNiAyOS40NTU0LC0yOS4zOTI4NCIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzAwMDAwMDtzdHJva2Utd2lkdGg6NS40NDI2OTMyMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6NDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIgLz4NCiAgICA8L2c+DQogIDwvZz4NCjwvc3ZnPg=="
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
