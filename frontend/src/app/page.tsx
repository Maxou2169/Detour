'use client'

import CriteriasAndMapComponent from "./map_criterias";
import react, { use, useState } from "react";
import AutoCompleteAddressComponent, { Address } from "./autocomplete_address";
import { ItineraryComponent } from "./ItineraryComponent"
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "./PointCriteriasComponent";
import DropdownOnOffComponent from "./DropdownOnOffComponent";
import PointsMapComponent from "./PointsMapComponent";

export default function Home() {
  const [addr, setAddr] = useState<Address[]>([]);
  const [criterias, setCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());
  return (
    <main className="bg-white min-h-screen">
        <div className="w-1/3 mx-auto">
          <ItineraryComponent value={addr} onChange={setAddr} className="pt-2"/>
          <DropdownOnOffComponent title="Personnalisez vos critères de recherche" className="mt-2" checked={true}>
            <PointCriteriasComponent value={criterias} onChange={(crit) => (console.log(JSON.stringify(crit)), setCriterias(crit))} />
          </DropdownOnOffComponent>
          <PointsMapComponent criterias={criterias} className="text-black" />
        </div>
    </main>
  );
}

// <CriteriasAndMapComponent />