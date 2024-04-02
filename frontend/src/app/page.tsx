'use client'
import React, { useState } from "react";
import Image from "next/image";
import AutoCompleteAddressComponent, { Address } from "./autocomplete_address";
import PointsCirclesComponent from "./points_circle";
import { ItineraryComponent } from "./ItineraryComponent";
import { FilterButton } from "./AddFilterComponent";
import {SubmitItinerary} from "./SubmitItinaryComponent";

export default function Home() {
  const [addr, setAddr] = useState<Address[]>([]);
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
    <main className="flex min-h-screen flex-col items-center justify-between p-24">

        <PointsCirclesComponent className="text-black h-10 w-56 rounded-md border-gray-200 px-3" />

        <ItineraryComponent value={addr} onChange={setAddr} className="text-black"/>*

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
