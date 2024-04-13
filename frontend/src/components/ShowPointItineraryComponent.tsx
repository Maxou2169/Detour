import { Point } from "./PresentationComponent";
import React, { useState } from "react";

const ShowPointItineraryComponent = ({ point }: { point: Point }) => {
    const [showFull, setShowFull] = useState(false);

    if (showFull) {
        return (
            <div onClick={() => setShowFull(!showFull)} className="h-1/24">
                <div className="block max-w-sm p-6 bg-white rounded-lg shadow hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700">
                    <strong className="mb-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white">{point.name}</strong>
                    <p className="font-normal text-gray-700 dark:text-gray-400">{point.location.address}</p>
                </div>
            </div>
        )
    } else {
        return (
            <div onClick={() => setShowFull(!showFull)} className="max-w-sm h-auto p-6 bg-white rounded-lg dark:bg-gray-800 dark:border-gray-700">
                <div className="w-7 h-7 text-gray-500 dark:text-gray-400 mb-3">{point.criterias?.numerical_interest ? `${(point.criterias.numerical_interest * 5)}⭐` : "🤷‍♂️⭐"}</div>
                    <strong className="mb-2 text-xl font-semibold tracking-tight text-gray-900 dark:text-white">{point.name}</strong>
                <p className="mb-3 font-normal text-gray-500 dark:text-gray-400">{point.location.address}</p>
                <div className="inline-flex font-medium items-center text-gray-400">
                    {point.description}
                </div>
            </div>
        )
    }
}

export default ShowPointItineraryComponent;
