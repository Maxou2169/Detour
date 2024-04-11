'use client'
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import AutoCompleteAddressComponent, { Address } from "../components/AutocompleteAddressComponents";
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "../components/PointCriteriasComponent";
import DropdownOnOffComponent from "../components/DropdownOnOffComponent";
import PointsMapComponent from "../components/PointsMapComponent";
import { ItineraryComponent } from "../components/ItineraryComponent";
import ShowPointItineraryComponent from "../components/ShowPointItineraryComponent"

import { itineraryCriteriasBuilder, ItineraryCriterias } from "../components/ItineraryCriteriasComponent";
import ItineraryCriteriasComponent from "../components/ItineraryCriteriasComponent";
import CarrousselComponent from "../components/CarrousselComponent";
import { pointList } from "../data_structures/dataCarrousel";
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
          <ItineraryCriteriasComponent value={itineraryCriterias} onChange={setItineraryCriterias} className="mx-auto mt-2"/>
        </DropdownOnOffComponent>
        <div className="w-full flex flex-row justify-end mt-2">
          <button className="px-3 py-2 bg-green-600 text-white rounded-md" onClick={redirectToItinerary}>Rechercher l&apos;itinéraire</button>
        </div>
        <PointsMapComponent criterias={pointCriterias} className="text-black" />
      </div>
      <CarrousselComponent pointList={pointList}/>
    </main>
  );
}
