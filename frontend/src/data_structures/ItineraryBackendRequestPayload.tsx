import { Address } from "@/components/AutocompleteAddressComponents";
import { ItineraryCriterias } from "@/components/ItineraryCriteriasComponent";
import { PointCriterias } from "@/components/PointCriteriasComponent";

export interface ItineraryBackendRequestPayload {
    criterias : {
        point: PointCriterias,
        itinerary: ItineraryCriterias
    };

    geoJsonWaypoints: {
        type: string,
        coordinates: number[][],
        properties: object
    };
}

export interface ClientSideItinRequestPayloads {
    pointCriterias: PointCriterias,
    itineraryCriterias: ItineraryCriterias,
    addresses: Address[]
};

export const zip = (csirp : ClientSideItinRequestPayloads) : ItineraryBackendRequestPayload => {
    return {
        criterias: {
            point: csirp.pointCriterias,
            itinerary: csirp.itineraryCriterias
        },
        geoJsonWaypoints: {
            type: "LineString",
            coordinates: csirp.addresses.filter(addr => addr.coordinates !== null).map(addr => addr.coordinates as number[]),
            properties: {}
        }
    }
}