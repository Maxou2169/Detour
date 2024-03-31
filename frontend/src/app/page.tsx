'use client'

import PointsCirclesComponent from "./points_circle";
import PointCriterias from "./map_criterias";
import react, { use, useState } from "react";
import AutoCompleteAddressComponent, { Address } from "./autocomplete_address";
import { ItineraryComponent } from "./ItineraryComponent"

export default function Home() {
  const [addr, setAddr] = useState<Address[]>([]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <ItineraryComponent value={addr} onChange={setAddr} className="text-black"/>

        <PointCriterias className="text-black h-10 w-56 rounded-md border-gray-200 px-3"></PointCriterias>
    </main>
  );
}
