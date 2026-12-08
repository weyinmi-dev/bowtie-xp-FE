import { type RefObject } from "react";
import Diagrams from "./TreesAndDiagrams/Diagrams";
import Trees from "./TreesAndDiagrams/Trees";

interface BowtiesTableProps {
  containerRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  expansionLevel: number;
  isTreeVisible: boolean;
  transformStyle: React.CSSProperties;
}

const BowtiesTable = ({
  containerRef,
  contentRef,
  expansionLevel,
  isTreeVisible,
  transformStyle,
}: BowtiesTableProps) => {
  const treeAndDiagram = "treeAndDiagram";

  return (
    <div id={treeAndDiagram}>
      <Trees isVisible={isTreeVisible} />
      <Diagrams
        containerRef={containerRef}
        contentRef={contentRef}
        expansionLevel={expansionLevel}
        transformStyle={transformStyle}
      />
    </div>
  );
};

export default BowtiesTable;
