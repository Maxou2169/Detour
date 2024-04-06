'use client'
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "@/components/PointCriteriasComponent";
import PointsMapComponent from "@/components/PointsMapComponent";

export default function MapPage() {
    const [pointCriterias, setPointCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());
    return <div>
        <PointCriteriasComponent value={pointCriterias} onChange={setPointCriterias} />
        <PointsMapComponent className="map" criterias={pointCriterias} />
    </div>
}