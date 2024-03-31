// @ts-nocheck

import React, { useState } from "react";
import CriteriasComponent from "./criterias";
import PointsMapComponent from "./points_map";

const PointCriterias = ({ className }) => {
  const [criteria, setCriteria] = useState({});
  const [point, setPoint] = useState({});

  return (
    <div>
     <PointsMapComponent
        className={className}
        criterias={criteria}
      />
      <CriteriasComponent
        className={className}
        onChange={setCriteria}
      />
    </div>
  );
};

export default PointCriterias;
