"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function ItineraryPage() {
    const router = useRouter();

    const getPayloadFromUrl = (url: string, param: string) : string => {
        const queryString = url.split("?")[1];
        const params = new URLSearchParams(queryString);
        if (params.get(param) === null) {
            return "";
        }
        return params.get(param) as string;
    }

    useEffect(() => {
        const redirectToItinerary = () => {
            router.push(`/itinerary?payload=${encodeURIComponent(getPayloadFromUrl(router.asPath, "payload"))}`);
        };
        redirectToItinerary();
    }, []);

    return <div></div>
}
