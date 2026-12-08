const Sidebar = () => {
  return (
    <aside className="col-md-3 col-sm-4">
      <div
        className="MuiBox-root css-1dmtma1"
        data-render-slot="sidebar"
        data-testid="render-slot-sidebar"
        style={{ transform: "translateX(72px)" }}
      >
        <div className="MuiBox-root css-isasm9">
          <div
            className="MuiBox-root css-8atqhb"
            data-testid="sidebar-button-wrapper"
          >
            <a
              className="MuiButtonBase-root css-4xg7wt"
              tabIndex={0}
              data-testid="sidebar-button"
              aria-label="Home"
              href="#"
            >
              <div className="MuiBox-root css-1gzu3j6">
                <p className="MuiBox-root css-it8c6v" id="logo-alt">
                  Wolters Kluwer Enablon
                </p>
                <svg
                  width={36}
                  height={36}
                  aria-labelledby="logo-alt"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 250 250"
                >
                  <path
                    d="M95.52 36.63V3.46a126.08 126.08 0 0 0-58.91 33.17h58.91"
                    fill="#469dd7"
                  />
                  <path
                    d="M154.43 36.63V3.46a125.5 125.5 0 0 1 58.91 33.17h-58.91"
                    fill="#0081c8"
                  />
                  <path
                    d="M125.1 0a125.77 125.77 0 0 0-29.58 3.46v33.17h58.91V3.46A129.32 129.32 0 0 0 125.1 0"
                    fill="#a0c2e4"
                  />
                  <path
                    d="M154.43 213.38v33.17a125.5 125.5 0 0 0 58.91-33.17h-58.91M95.52 213.38v33.17a126.08 126.08 0 0 1-58.91-33.17h58.91"
                    fill="#0081c8"
                  />
                  <path
                    d="M124.85 250a125.83 125.83 0 0 0 29.58-3.45v-33.17H95.52v33.17a130.78 130.78 0 0 0 29.33 3.45"
                    fill="#469dd7"
                  />
                  <path
                    d="M213.35 95.55h33.16a126 126 0 0 0-33.16-58.91v58.91M213.35 154.46h33.16a125.48 125.48 0 0 1-33.16 58.92v-58.92"
                    fill="#0081c8"
                  />
                  <path
                    d="M250 125.14a125.33 125.33 0 0 0-3.46-29.59h-33.19v58.91h33.16a123.07 123.07 0 0 0 3.49-29.32"
                    fill="#469dd7"
                  />
                  <path
                    d="M36.61 154.46H3.44a125.49 125.49 0 0 0 33.17 58.92v-58.92"
                    fill="#0081c8"
                  />
                  <path
                    d="M36.61 95.55H3.44a126 126 0 0 1 33.17-58.91v58.91"
                    fill="#469dd7"
                  />
                  <path
                    d="M0 124.88a125.19 125.19 0 0 0 3.46 29.58h33.15V95.55H3.44A129.32 129.32 0 0 0 0 124.88"
                    fill="#a0c2e4"
                  />
                  <path d="M36.61 95.55h58.91V36.64H36.61z" fill="#93cc84" />
                  <path d="M36.61 154.46h58.91V95.55H36.61z" fill="#c6e3bd" />
                  <path d="M36.61 213.38h58.91v-58.92H36.61z" fill="#6ebf5d" />
                  <path d="M95.52 95.55h58.91V36.64H95.52z" fill="#c6e3bd" />
                  <path d="M95.52 154.46h58.91V95.55H95.52z" fill="#e4105b" />
                  <path d="M95.52 213.38h58.91v-58.92H95.52z" fill="#93cc84" />
                  <path d="M154.43 95.55h58.91V36.64h-58.91z" fill="#6ebf5d" />
                  <path d="M154.43 154.46h58.91V95.55h-58.91z" fill="#93cc84" />
                  <path
                    d="M154.43 213.38h58.91v-58.92h-58.91z"
                    fill="#6ebf5d"
                  />
                </svg>
              </div>
            </a>
          </div>
          <nav
            className="MuiBox-root css-1jed7ap"
            aria-label="Sidebar Main Menu"
          >
            <div
              className="MuiBox-root css-8atqhb"
              data-testid="sidebar-button-wrapper"
            >
              <a
                className="MuiButtonBase-root css-rglfl4"
                tabIndex={0}
                aria-label="Home"
                href="#"
              >
                <svg
                  className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-lnffrt"
                  focusable="false"
                  aria-hidden="true"
                  role="img"
                  viewBox="0 0 24 24"
                  fill="#AEAEAE"
                  width={24}
                  height={24}
                >
                  <path d="M11.2852,2.2888 C11.6622,1.9038 12.3382,1.9038 12.7152,2.2888 L12.7152,2.2888 L20.4242,10.1728 C20.7902,10.5488 21.0002,11.0728 21.0002,11.6118 L21.0002,11.6118 L21.0002,19.9878 C21.0002,21.0908 20.1522,21.9878 19.1112,21.9878 L19.1112,21.9878 L13.2392276,21.9886722 C13.1607886,21.996152 13.080956,22 13,22 L11,22 C10.9188832,22 10.8388943,21.9961367 10.760305,21.9886276 L4.8882,21.9878 C3.8472,21.9878 3.0002,21.0908 3.0002,19.9878 L3.0002,19.9878 L3.0002,11.6118 C3.0002,11.0728 3.2102,10.5488 3.5752,10.1738 L3.5752,10.1738 Z M11.9982,4.4198 L5.0062,11.5708 L5.0002,19.9878 L8.9992,19.98705 L9,15.6 C9,14.7163444 9.8954305,14 11,14 L13,14 C14.1045695,14 15,14.7163444 15,15.6 L14.9992,19.98705 L18.9902,19.9878 L19.0002,11.6118 L11.9982,4.4198 Z M13,16 L11,16 L10.9992,19.98705 L12.9992,19.98705 L13,16 Z" />
                </svg>
                <span className="MuiBox-root css-yefn7x">Home</span>
              </a>
            </div>
            <div
              className="MuiBox-root css-8atqhb"
              data-testid="sidebar-button-wrapper"
            >
              <button
                className="MuiButtonBase-root Mui-disabled css-wgm63q"
                tabIndex={-1}
                type="button"
                disabled
                data-testid="sidebar-button"
                aria-label="Saved"
              >
                <svg
                  className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-lnffrt"
                  focusable="false"
                  aria-hidden="true"
                  role="img"
                  viewBox="0 0 24 24"
                  fill="#AEAEAE"
                  width={24}
                  height={24}
                >
                  <path d="M12.8955468,2.51120182 L15.4425468,7.64928134 L21.1435468,8.47923254 C21.5205468,8.53436215 21.8345468,8.79898427 21.9505468,9.16283968 C22.0675468,9.5266951 21.9695468,9.92563299 21.6945468,10.1912575 L17.5745468,14.1856482 L18.5465468,19.8269107 C18.6105468,20.2027944 18.4575468,20.5826875 18.1495468,20.8072154 C17.9765468,20.935517 17.7695468,20.9996678 17.5615468,20.9996678 C17.4025468,20.9996678 17.2435468,20.9625806 17.0985468,20.8864015 L11.9995468,18.2161238 L6.90054683,20.8864015 C6.56254683,21.0628163 6.15454683,21.0317432 5.84954683,20.8072154 C5.54154683,20.5826875 5.38854683,20.2027944 5.45254683,19.8269107 L6.42454683,14.1856482 L2.30454683,10.1912575 C2.02954683,9.92563299 1.93154683,9.5266951 2.04854683,9.16283968 C2.16454683,8.79898427 2.47854683,8.53436215 2.85554683,8.47923254 L8.55654683,7.64928134 L11.1035468,2.51120182 C11.4415468,1.82959939 12.5575468,1.82959939 12.8955468,2.51120182 Z M11.9995468,5.20854322 L10.1135468,9.01148385 C9.96754683,9.30617667 9.68654683,9.50965504 9.36154683,9.5567658 L5.15854683,10.170208 L8.19454683,13.1131267 C8.43254683,13.3446711 8.54154683,13.6774534 8.48454683,14.0042217 L7.76754683,18.1710177 L11.5365468,16.1963754 C11.6815468,16.1211986 11.8405468,16.0831091 11.9995468,16.0831091 C12.1585468,16.0831091 12.3175468,16.1211986 12.4625468,16.1963754 L16.2315468,18.1710177 L15.5145468,14.0042217 C15.4575468,13.6774534 15.5665468,13.3446711 15.8045468,13.1131267 L18.8405468,10.170208 L14.6375468,9.5567658 C14.3125468,9.50965504 14.0315468,9.30617667 13.8855468,9.01148385 L11.9995468,5.20854322 Z" />
                </svg>
                <span className="MuiBox-root css-yefn7x">Saved</span>
              </button>
            </div>
            <div
              className="MuiBox-root css-8atqhb"
              data-testid="sidebar-button-wrapper"
            >
              <button
                className="MuiButtonBase-root css-uold2c"
                tabIndex={0}
                type="button"
                aria-label="Apps"
                aria-current="true"
              >
                <svg
                  className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-lnffrt"
                  focusable="false"
                  aria-hidden="true"
                  role="img"
                  viewBox="0 0 24 24"
                  fill="#AEAEAE"
                  width={24}
                  height={24}
                >
                  <path d="M11,13 L11,21 L3,21 L3,13 L11,13 Z M21,13 L21,21 L13,21 L13,13 L21,13 Z M9,15 L5,15 L5,19 L9,19 L9,15 Z M19,15 L15,15 L15,19 L19,19 L19,15 Z M11,3 L11,11 L3,11 L3,3 L11,3 Z M21,3 L21,11 L13,11 L13,3 L21,3 Z M9,5 L5,5 L5,9 L9,9 L9,5 Z" />
                </svg>
                <span className="MuiBox-root css-yefn7x">Apps</span>
              </button>
            </div>
          </nav>
          <footer className="MuiBox-root css-1iew7cs">
            <div
              className="MuiBox-root css-8atqhb"
              data-testid="sidebar-button-wrapper"
            >
              <button
                className="MuiButtonBase-root css-rglfl4"
                tabIndex={0}
                type="button"
                data-testid="profile-menu-button"
                aria-label="Account Seyi Olusanya"
                aria-current="false"
                id="account-button"
                aria-haspopup="true"
                aria-expanded="false"
              >
                <div className="MuiAvatar-root MuiAvatar-circular MuiAvatar-colorDefault css-170cyvc">
                  SO
                </div>
              </button>
            </div>
          </footer>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
