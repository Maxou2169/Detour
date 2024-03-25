'use client'

import Image from "next/image";
import AutoCompleteAddressComponent from "./autocomplete_address";
import PointsCirclesComponent from "./points_circle";
import PointCriterias from "./map_criterias";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
        <AutoCompleteAddressComponent className="text-black h-10 w-56 rounded-md border-gray-200 px-3" />
        <PointCriterias className="text-black h-10 w-56 rounded-md border-gray-200 px-3"></PointCriterias>
    </main>
  );
}
