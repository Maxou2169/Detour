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
        (async () => {
            try {
                // Verify query paylaod exists or redirect to home
                const stringPayload = getPayloadFromUrl(router.asPath, "payload");
                if (stringPayload === null) {
                    router.push("/");
                }
    
                const clientSidePayload : ClientSideItinRequestPayloads = JSON.parse(stringPayload as string);
                setClientSidePayload(clientSidePayload);
    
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
                alert("Foirax");
                router.push("/");
                return;
            }

            const clientSidePayload : ClientSideItinRequestPayloads = JSON.parse(stringPayload as string);
            setClientSidePayload(clientSidePayload);

            const serverPayload: ItineraryBackendRequestPayload = zip(clientSidePayload);
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/create_itinerary/`, {
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                method: "POST",
                body: JSON.stringify(serverPayload),
            });
            const json = await response.json();
            setServerReponse(json);
        } catch (e) {
            alert("Erreur lors de la récupération des données.");
            console.log(e);
            router.push("/");
        }
    };

    useEffect(() => {
        fetchData();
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
            <div className="w-screen h-screen flex flex-row">
                <div className="w-2/3">
                    <ItineraryMapComponent className="map" add={clientSidePayload?.addresses} pointCriterias = {clientSidePayload?.pointCriterias} itineraireCriterias = {clientSidePayload.itineraryCriterias} response= {serverResponse}></ItineraryMapComponent>
                </div>
                <div className="w-1/3 flex flex-col">
                    <DropdownOnOffComponent title="Modifiez vos critères" className="" checked={false}>
                        <ItineraryComponent value={clientSidePayload.addresses} onChange={(value) => setClientSidePayload({...clientSidePayload, addresses: value})} className="pt-2"/>
                        <PointCriteriasComponent value={clientSidePayload.pointCriterias} onChange={(value) => setClientSidePayload({...clientSidePayload, pointCriterias: value})}/>
                        <ItineraryCriteriasComponent value={clientSidePayload.itineraryCriterias} onChange={(value) => setClientSidePayload({...clientSidePayload, itineraryCriterias: value})} className=""/>
                        <button onClick={() => {updateCriterias()}}>Update</button>
                    </DropdownOnOffComponent>
                </div>
            </div>
        )}
    </div>);
}