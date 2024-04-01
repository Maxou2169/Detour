'use client'

import CriteriasAndMapComponent from "./map_criterias";
import react, { use, useState } from "react";
import AutoCompleteAddressComponent, { Address } from "./autocomplete_address";
import { ItineraryComponent } from "./ItineraryComponent"
import PCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "./criterias";

export default function Home() {
  const [addr, setAddr] = useState<Address[]>([]);
  const [criterias, setCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());
  return (
    <main className="bg-white min-h-screen">
        <ItineraryComponent value={addr} onChange={setAddr} className=""/>
        <div className="w-1/4 ml-10 mt-5">
          <PCriteriasComponent value={criterias} onChange={(crit) => (console.log(crit), setCriterias(crit))} />
        </div>
    </main>
  );
}

// <CriteriasAndMapComponent />