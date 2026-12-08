const Navbar = () => {
  return (
    <nav className="navbar navbar-default">
      <div className="container-fluid">
        <div className="navbar-header">
          <a className="navbar-brand" href="#">
            BowTieXP Enterprise
          </a>
        </div>

        <div
          className="MuiBox-root css-l9exx8"
          data-render-slot="header"
          data-testid="render-slot-header"
        >
          <header className="MuiBox-root css-12wm036">
            <div
              className="MuiBox-root css-6su6fj"
              style={{ width: "72px" }}
            ></div>
            <div
              className="MuiBox-root css-m6bf1g"
              style={{ width: "calc(100% - 72px)" }}
            >
              <div className="MuiBox-root css-1daadto" data-testid="headerRow">
                <div className="MuiBox-root css-pxn7om">
                  <nav
                    className="MuiBox-root css-8atqhb"
                    aria-label="Breadcrumbs"
                  >
                    <ol
                      className="MuiBox-root css-fljnfs"
                      data-testid="breadcrumbs-list"
                      style={{ visibility: "visible" }}
                    >
                      <li
                        className="MuiBox-root css-1vma1nw"
                        aria-label="Home"
                        data-mui-tooltip="true"
                      >
                        <a className="MuiBox-root css-ta02t9" href="#">
                          Home
                        </a>
                      </li>
                      <svg
                        className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-l3edpj"
                        focusable="false"
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        data-testid="ChevronRightIcon"
                      >
                        <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"></path>
                      </svg>
                      <li
                        className="MuiBox-root css-1eu8k0s"
                        aria-label="Bowties"
                        data-mui-tooltip="true"
                      >
                        <span
                          className="MuiBox-root css-1u8qly9"
                          tabIndex={-1}
                          aria-current="page"
                        >
                          Bowties
                        </span>
                      </li>
                    </ol>
                  </nav>
                  <button
                    className="MuiButtonBase-root MuiIconButton-root MuiIconButton-sizeMedium css-1xlmfde"
                    tabIndex={0}
                    type="button"
                    aria-haspopup="true"
                    aria-label="Open menu"
                    aria-expanded="false"
                    id="mui-15"
                  >
                    <svg
                      viewBox="0 -128 350.902 350"
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                    >
                      <path d="M350.902 47.61c0 26.046-21.113 47.16-47.16 47.16-26.047 0-47.16-21.114-47.16-47.16 0-26.044 21.113-47.16 47.16-47.16 26.047 0 47.16 21.116 47.16 47.16zM222.61 47.61c0 26.046-21.114 47.16-47.16 47.16-26.044 0-47.16-21.114-47.16-47.16 0-26.044 21.116-47.16 47.16-47.16 26.046 0 47.16 21.116 47.16 47.16zM94.32 47.61c0 26.046-21.113 47.16-47.16 47.16S0 73.656 0 47.61C0 21.565 21.113.45 47.16.45s47.16 21.116 47.16 47.16zm0 0"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </header>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
