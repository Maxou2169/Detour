'use client'
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import AutoCompleteAddressComponent, { Address } from "../components/AutocompleteAddressComponents";
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "../components/PointCriteriasComponent";
import DropdownOnOffComponent from "../components/DropdownOnOffComponent";
import PointsMapComponent from "../components/PointsMapComponent";
import { ItineraryComponent } from "../components/ItineraryComponent";
import { FilterButton } from "../components/AddFilterComponent";
import {SubmitItinerary} from "../components/SubmitItinaryComponent";

import { itineraryCriteriasBuilder, ItineraryCriterias } from "../components/ItineraryCriteriasComponent";
import ItineraryCriteriasComponent from "../components/ItineraryCriteriasComponent";

export default function Home() {
  const router = useRouter();
  const [addr, setAddr] = useState<Address[]>([]);
  const [pointCriterias, setPointCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());
  const [itineraryCriterias, setItineraryCriterias] = useState<ItineraryCriterias>(itineraryCriteriasBuilder());

  const redirectToItinerary = () => {
    router.push(`/itinerary?payload=${encodeURIComponent(JSON.stringify({ addresses: addr, pointCriterias: pointCriterias, itineraryCriterias: itineraryCriterias }))}`);
  }

  return (
    <main className="bg-white min-h-screen text-black">
        <div className="w-1/3 mx-auto">
          <ItineraryComponent value={addr} onChange={setAddr} className="pt-2"/>
          <DropdownOnOffComponent title="Personnalisez vos critères de recherche" className="mt-2" checked={true}>
            <PointCriteriasComponent value={pointCriterias} onChange={(crit) => (console.log(JSON.stringify(crit)), setPointCriterias(crit))} />
            <ItineraryCriteriasComponent value={itineraryCriterias} onChange={setItineraryCriterias} className="w-1/3 mx-auto mt-2"/>
          </DropdownOnOffComponent>
          <button onClick={redirectToItinerary}>Rechercher l&apos;itinéraire</button>
          <PointsMapComponent criterias={pointCriterias} className="text-black" />
        </div>

      </main>
  );
}
