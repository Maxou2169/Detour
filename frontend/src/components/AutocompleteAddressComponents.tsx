'use client'
import { FormEvent, useEffect, useState } from "react";

interface Address {
    label: string;
    coordinates: number[] | null;
};

interface ACAddrComponentProps {
    value: Address;
    onChange: (value: Address) => void;
    className: string;
};

const AutocompleteAddressComponent = ({value, onChange, className} : ACAddrComponentProps) => {
    const [randomID, setRandomID] = useState<string>(Math.floor(Math.random()*100000).toString());
    const [addresses, setAddresses] = useState<Address[]>([]);

    useEffect(() => {
        const f = async () => {
            const callUrl = process.env.NEXT_PUBLIC_API_URL + '/autocomplete_address/proxy?' + new URLSearchParams({ addr: value.label });
            const res = await fetch(callUrl);
            const apiRequestContent = await res.json();
            
            //@ts-ignore
            if (apiRequestContent.features && apiRequestContent.features.length > 0) { // @ts-ignore
                const addressesOptions = apiRequestContent.features.map(feature => ({
                    label: feature.properties.label,
                    coordinates: feature.geometry.coordinates
                }));
                setAddresses(addressesOptions);
            }
        }
        f();
    }, [value]);

    const findAddressObjectByLabel = (label: string) => {
        const found_addr =  addresses.find(address => address.label === label);
        if (found_addr == undefined) {
            return {label: label, coordinates : null};
        } else {
            return found_addr;
        }
    }

    return (
        <div>
            <input list={randomID} placeholder="Entrez une adresse..." className={className} value={value.label} onChange={e => onChange(findAddressObjectByLabel(e.target.value))}/>
            <datalist id={randomID} onChange={e =>
                e.currentTarget.nodeValue === null ? onChange({label: "", coordinates: null}) :
                    onChange(findAddressObjectByLabel(e.currentTarget.nodeValue))
            }>
                {addresses?.map((address, index) => 
                    <option key={index} value={address.label}>{address.label}</option>
                )}
            </datalist>
        </div>
    );
}

export default AutocompleteAddressComponent;
export { AutocompleteAddressComponent as ACAddrComponent, AutocompleteAddressComponent};
export type {Address};
