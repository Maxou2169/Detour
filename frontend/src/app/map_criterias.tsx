import React, { useState } from "react";
import PointCriteriasComponent, { PointCriterias } from "../components/PointCriteriasComponent";
import PointsMapComponent from "../components/PointsMapComponent";

const CriteriasAndMapComponent = () => {
  const [criteria, setCriteria] = useState({});
  const [point, setPoint] = useState({});

  return (
    <div>
     <PointsMapComponent
        className=""
        criterias={criteria}
      />
      <PointCriteriasComponent
        value={criteria as PointCriterias}
        onChange={setCriteria}
      />
    </div>
  );
};

export default CriteriasAndMapComponent;
