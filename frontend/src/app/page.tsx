'use client'

import Image from "next/image";
import AutoCompleteAddressComponent from "./autocomplete_address";
import PointsCirclesComponent from "./points_circle";
import PointsMapComponent from "./points_map";
import CriteriasComponent from "./criterias";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <AutoCompleteAddressComponent className="text-black h-10 w-56 rounded-md border-gray-200 px-3" />
        <PointsCirclesComponent className="text-black h-10 w-56 rounded-md border-gray-200 px-3" />
        <PointsMapComponent className="text-black h-10 w-56 rounded-md border-gray-200 px-3" />
        <CriteriasComponent className="text-black h-10 w-56 rounded-md border-gray-200 px-3" />
    </main>
  );
}
