// @ts-nocheck
'use client'
import { FormEvent, useState } from "react";

const AutoCompleteAddressComponent = ({className, addresses, setAddresses}) => {
    const [randomID, setRandomID] = useState(Math.floor(Math.random()*100000));
    const [inputAddress, setInputAddress] = useState("");

    const updateAddress = async (addr : string) => {
        setInputAddress(addr);
        const callUrl = process.env.NEXT_PUBLIC_API_URL + '/autocomplete_address/proxy?' + new URLSearchParams({ addr: addr });
        console.log(addr, callUrl); //faire des trucs
        const res = await fetch(callUrl);
        const apiRequestContent = await res.json();
    
        if (apiRequestContent.features && apiRequestContent.features.length > 0) {
            const addressesTab = apiRequestContent.features.map(feature => ({
                label: feature.properties.label,
                coordinates: feature.geometry.coordinates
            })); 
            setAddresses(addressesTab);
        }
    };
    

    
    return (
        <div>
            <input list={randomID} placeholder="Entrez une adresse..." className={className} value={inputAddress} onChange={e => updateAddress(e.target.value)}/>
            <datalist id={randomID} onChange={e => updateAddress(e.target.value)}>
                {addresses?.map((address, index) => 
                    <option key={index} value={address.label}>{address.label} ({address.coordinates.join(', ')})</option>
                )}
            </datalist>
        </div>
    );
}

export default AutoCompleteAddressComponent;