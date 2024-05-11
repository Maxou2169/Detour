'use client';
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import PointCriteriasComponent, { PointCriterias, pointCriteriasInitialiser } from "@/components/PointCriteriasComponent";
import dynamic from "next/dynamic";

import "../app/globals.css";
import Link from "next/link";

const PointsMapComponent = dynamic(() => import('@/components/PointsMapComponent'), { ssr: false });

export default function MapPage() {
    const [pointCriterias, setPointCriterias] = useState<PointCriterias>(pointCriteriasInitialiser());
    return <div className="w-screen h-screen relative">
        <div className="absolute top-4 left-4 w-1/4 shadow-lg" style={{zIndex: 1000}}>
            <PointCriteriasComponent value={pointCriterias} onChange={setPointCriterias} />
        </div>
        <Link href="/">
            <div className="absolute bottom-2 right-2 w-1/12 aspect-square shadow-sm flex" style={{zIndex: 1000}}>
                <Image src="/logo_square.png" alt="logo" fill={true} className="flex-grow w-full h-auto"/>
            </div>
        </Link>
        <div className="w-full h-full z-1">
            <PointsMapComponent className="w-full h-full" criterias={pointCriterias} />
        </div>
    </div>
}