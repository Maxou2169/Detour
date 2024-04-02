'use client'
import React, { useState } from "react";
import Image from "next/image";
import AutoCompleteAddressComponent, { Address } from "./autocomplete_address";
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "./PointCriteriasComponent";
import DropdownOnOffComponent from "./DropdownOnOffComponent";
import PointsMapComponent from "./PointsMapComponent";
import { ItineraryComponent } from "./ItineraryComponent";
import { FilterButton } from "./AddFilterComponent";
import {SubmitItinerary} from "./SubmitItinaryComponent";

export default function Home() {
  const [addr, setAddr] = useState<Address[]>([]);
  const [criterias, setCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());

  const [showFilter, setShowFilter] = useState(false);
  const [activityTab, setActivityTab] = useState([]);
  const [numberOfPointsMin, setNumberOfPointsMin] = useState();
  const [numberOfPointsMax, setNumberOfPointsMax] = useState();
  const [activityTimeMax,setActivityTimeMax] = useState();
  const [activityTimeMin,setActivityTimeMin] = useState();
  const [dateEtHeureDepart, setDateEtHeureDepart] = useState();
  const [detourMax,setDetourMax] = useState();
  const [distanceEntreLesPoints,setDistanceEntreLesPoints]= useState();

  return (
    <main className="bg-white min-h-screen text-black">
        <div className="w-1/3 mx-auto">
          <ItineraryComponent value={addr} onChange={setAddr} className="pt-2"/>
          <DropdownOnOffComponent title="Personnalisez vos critères de recherche" className="mt-2" checked={true}>
            <PointCriteriasComponent value={criterias} onChange={(crit) => (console.log(JSON.stringify(crit)), setCriterias(crit))} />
          </DropdownOnOffComponent>
          <PointsMapComponent criterias={criterias} className="text-black" />
        </div>

        <FilterButton showFilter={showFilter} setShowFilter={setShowFilter}
        activityTab={activityTab} setActivityTab={setActivityTab}
        setNumberOfPointsMin={setNumberOfPointsMin} setNumberOfPointsMax={setNumberOfPointsMax}
        setActivityTimeMin={setActivityTimeMin} setActivityTimeMax={setActivityTimeMax}
        setDateEtHeureDepart={setDateEtHeureDepart} setDetourMax={setDetourMax} setDistanceEntreLesPoints={setDistanceEntreLesPoints}
        />

        <SubmitItinerary activityTab={activityTab} numberOfPointsMin={numberOfPointsMin}
         numberOfPointsMax={numberOfPointsMax} activityTimeMax={activityTimeMax} activityTimeMin={activityTimeMin}
         dateEtHeureDepart={dateEtHeureDepart} detourMax={detourMax} distanceEntreLesPoints={distanceEntreLesPoints}/>
      </main>
  );
}

// <CriteriasAndMapComponent />
