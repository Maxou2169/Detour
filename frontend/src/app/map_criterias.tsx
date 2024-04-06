import React, { useState } from "react";
import PointCriteriasComponent from "../components/PointCriteriasComponent";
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
        className=""
        onChange={setCriteria}
      />
    </div>
  );
};

export default CriteriasAndMapComponent;
