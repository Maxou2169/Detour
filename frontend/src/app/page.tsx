"use client";
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import AutoCompleteAddressComponent, {
  Address,
} from "../components/AutocompleteAddressComponents";
import PointCriteriasComponent, {
  PointCriterias,
  pointCriteriasInitialiser,
} from "../components/PointCriteriasComponent";
import DropdownOnOffComponent from "../components/DropdownOnOffComponent";
import PointsMapComponent from "../components/PointsMapComponent";
import { ItineraryComponent } from "../components/ItineraryComponent";

import {
  itineraryCriteriasBuilder,
  ItineraryCriterias,
} from "../components/ItineraryCriteriasComponent";
import ItineraryCriteriasComponent from "../components/ItineraryCriteriasComponent";
import CarrousselComponent from "../components/CarrousselComponent";
import { pointList } from "../data_structures/dataCarrousel";

import Link from "next/link";

export default function Home() {
  const router = useRouter();
  const [addr, setAddr] = useState<Address[]>([]);
  const [pointCriterias, setPointCriterias] = useState<PointCriterias>(
    pointCriteriasInitialiser()
  );
  const [itineraryCriterias, setItineraryCriterias] =
    useState<ItineraryCriterias>(itineraryCriteriasBuilder());

  const redirectToItinerary = () => {
    router.push(
      `/itinerary?payload=${encodeURIComponent(
        JSON.stringify({
          addresses: addr,
          pointCriterias: pointCriterias,
          itineraryCriterias: itineraryCriterias,
        })
      )}`
    );
  };

  return (
    <main className="bg-white min-h-screen text-black">
      <div className="lg:w-1/3 sm:w-5/6 mx-auto">
        <header>
          <div className="mx-auto mt-3">
            <Image
              src="/logo.png"
              alt="Le logo de Détour"
              width={400}
              height={400}
              className="mx-auto"
            />
          </div>
          <p className="text-center text-gray-600">
            Rechercher un itinéraire - <Link href="/map" className="underline text-gray-600">Découvrir ses alentours</Link>
          </p>
        </header>
        <h1 className="text-xl text-gray-900 mt-6">Recherchez un itinéraire</h1>
        <ItineraryComponent
          value={addr}
          onChange={setAddr}
          className="shadow-sm"
        />
        <DropdownOnOffComponent
          title="Personnalisez vos critères de recherche"
          className="mt-3"
          checked={true}
        >
          <PointCriteriasComponent
            value={pointCriterias}
            onChange={(crit) => (
              console.log(JSON.stringify(crit)), setPointCriterias(crit)
            )}
          />
          <ItineraryCriteriasComponent
            value={itineraryCriterias}
            onChange={setItineraryCriterias}
            className="mx-auto mt-2"
          />
        </DropdownOnOffComponent>
        <div className="w-full flex flex-row justify-end mt-2">
          <button
            className="px-3 py-2 bg-green-600 text-white rounded-md"
            onClick={redirectToItinerary}
          >
            Rechercher l&apos;itinéraire
          </button>
        </div>
        <PointsMapComponent criterias={pointCriterias} className="text-black" />
        <div className="my-8">
          <h2 className="text-xl text-gray-900">Découvrez nos points d&apos;intérêt</h2>
          <CarrousselComponent pointList={pointList}/>
          <p className="text-right mt-1"><Link href="/map">En découvrir plus...</Link></p>
        </div>
      </div>
      <footer className="text-center text-gray-600">
          <p>Détour - 2024 - Réalisation M. Banegas, W. Cheikh, <a href="https://pegeot-kaiser.fr">E. Pegeot</a></p>
      </footer>
    </main>
  );
}
