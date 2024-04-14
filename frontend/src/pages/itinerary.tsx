"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { ClientSideItinRequestPayloads, ItineraryBackendRequestPayload, zip } from "@/data_structures/ItineraryBackendRequestPayload";
import PointCriteriasComponent from "@/components/PointCriteriasComponent";
import AutocompleteAddressComponent from "@/components/AutocompleteAddressComponents";
import { ItineraryComponent } from "@/components/ItineraryComponent";
import ItineraryCriteriasComponent from "@/components/ItineraryCriteriasComponent";
import ItineraryMapComponent from "@/components/ItineraryMapComponent";
import DropdownOnOffComponent from "@/components/DropdownOnOffComponent";
import ShowPointItineraryComponent from "@/components/ShowPointItineraryComponent";

import Link from "next/link";

import "@/app/globals.css"

const FullPageLoadingComponent = () => {
    return <div className="w-screen h-screen flex justify-center items-center bg-gray-200">
        <div className="text-gray-700 flex flex-col">
            <svg className="animate-spin mx-auto my-6 h-1/6 w-1/6 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <h1>On cherche le meilleur itinéraire pour vous...</h1>
        </div>
    </div>
}

export default function ItineraryPage() {
    const router = useRouter();
    const [serverResponse, setServerReponse] = useState<object>();
    const [clientSidePayload, setClientSidePayload] = useState<ClientSideItinRequestPayloads>();

    const getPayloadFromUrl = (url: string, param: string) => {
        const queryString = url.split("?")[1];
        const params = new URLSearchParams(queryString);
        return params.get(param);
    }

    useEffect(() => {
        (async () => {const stringPayload = getPayloadFromUrl(router.asPath, "payload");
        if (stringPayload === null) {
            router.push("/");
        }

        const clientSidePayload : ClientSideItinRequestPayloads = JSON.parse(stringPayload as string);
        setClientSidePayload(clientSidePayload);

        try {
            if (clientSidePayload === undefined) {
                return;
            }
            const serverPayload : ItineraryBackendRequestPayload = zip(clientSidePayload);
            console.log("AAA " +JSON.stringify(serverPayload));
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/create_itinerary/`, {
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                method: "POST",
                body: JSON.stringify(serverPayload),
            })
            const json = await response.json();
            setServerReponse(json);
        } catch {
            alert("Erreur lors de la récupération des données");
            router.push("/");
            return;
        }
        })();
    }, []);

    /**
     * Triggers a redirect to make a new query to the backend and everything
     */
        const updateCriterias = () => {
            if (clientSidePayload === undefined) {
                return;
            }
            router.push(`/refresh?payload=${encodeURIComponent(JSON.stringify(clientSidePayload))}`);
        }
    
    return (<div>
        {(serverResponse == undefined || clientSidePayload === undefined) ? <FullPageLoadingComponent />: (
            <div className="w-screen h-screen max-h-screen max-w-screen flex flex-row">
                <div className="w-2/3">
                    <ItineraryMapComponent className="map" adresses={clientSidePayload.addresses} response={serverResponse} />
                    <Link href="/">
                    <div className="absolute bottom-2 left-2 w-1/12 aspect-square shadow-sm flex" style={{zIndex: 1000}}>
                        <Image src="/logo_square.png" alt="logo" fill={true} className="flex-grow w-full h-auto"/>
                    </div>
                    </Link>
                </div>
                <div className="w-1/3 flex flex-col">
                    <DropdownOnOffComponent title="Modifiez vos critères" className="mt-2 shadow-md" checked={false}>
                        <ItineraryComponent value={clientSidePayload.addresses} onChange={(value) => setClientSidePayload({...clientSidePayload, addresses: value})} className="pt-2"/>
                        <PointCriteriasComponent value={clientSidePayload.pointCriterias} onChange={(value) => setClientSidePayload({...clientSidePayload, pointCriterias: value})}/>
                        <ItineraryCriteriasComponent value={clientSidePayload.itineraryCriterias} onChange={(value) => setClientSidePayload({...clientSidePayload, itineraryCriterias: value})} className=" mt-1"/>
                        <div className="flex flex-row justify-end mt-1">
                            <button onClick={() => updateCriterias()} className="block px-3 py-2 bg-green-600 text-white rounded-md">Recalculer l&apos;itinéraire</button>
                        </div>
                    </DropdownOnOffComponent>
                    <div className="max-h-full h-full flex flex-col justify-evenly  w-5/6 gap-3 mx-auto mt-3 overflow-auto">
                        {serverResponse.points.map((point, index) => <ShowPointItineraryComponent key={index} point={point} />)}
                    </div>
                </div>
            </div>
        )}
    </div>);
}