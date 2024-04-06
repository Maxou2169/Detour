'use client'
import React, { useState } from "react";
import Image from "next/image";
import AutoCompleteAddressComponent, { Address } from "./autocomplete_address";
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "./PointCriteriasComponent";
import DropdownOnOffComponent from "./DropdownOnOffComponent";
import PointsMapComponent from "./PointsMapComponent";
import { ItineraryComponent } from "./ItineraryComponent";
import ItineraryCriteriasComponent, { ItineraryCriterias, itineraryCriteriasItinitaliser } from "./ItineraryCriteriasComponent";

export default function Home() {
  const [addr, setAddr] = useState<Address[]>([]);
  const [criterias, setCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());
  const [it_criterias, setIt_Criterias] = useState<ItineraryCriterias>(itineraryCriteriasItinitaliser());
  const [showFilter, setShowFilter] = useState(false);

  return (
    <main className="bg-white min-h-screen text-black">
        <div className="w-1/3 mx-auto">
          <ItineraryComponent value={addr} onChange={setAddr} className="pt-2"/>
          <DropdownOnOffComponent title="Personnalisez vos critères de recherche" className="mt-2" checked={true}>
            <PointCriteriasComponent value={criterias} onChange={(crit) => (console.log(JSON.stringify(crit)), setCriterias(crit))} />
          </DropdownOnOffComponent>
          <PointsMapComponent criterias={criterias} className="text-black" />
        </div>
        <ItineraryCriteriasComponent value={it_criterias} onChange={(crit) => (console.log(JSON.stringify(crit)), setIt_Criterias(crit))} showFilter={showFilter} setShowFilter={setShowFilter}/>
      </main>
  );
}

// <CriteriasAndMapComponent />
