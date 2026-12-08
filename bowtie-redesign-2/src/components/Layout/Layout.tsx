import Footer from "./Footer.tsx";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar.tsx";
import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div>
      <Navbar />
      <div className="container-fluid">
        <div className="row">
          <Sidebar />
          <main className="">{children}</main>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
