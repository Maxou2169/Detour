// @ts-nocheck
'use client'
import { FormEvent, useState } from "react";

const AutoCompleteAddressComponent = ({className}) => {
    const [inputAddress, setInputAddress] = useState("");
    const [addresses, setAddresses] = useState([]);
    const [randomID, setRandomID] = useState(Math.floor(Math.random()*100000));

    const updateAddress = async (addr : string) => {
        setInputAddress(addr);

        const callUrl = process.env.NEXT_PUBLIC_API_URL + '/autocomplete_address/proxy?' + new URLSearchParams({ addr: addr });
        console.log(addr, callUrl);

        const res = await fetch(callUrl);
        const apiRequestContent = await res.json();

        if (apiRequestContent.features && apiRequestContent.features.length > 0) {
            const adresses = apiRequestContent.features.map(feature => feature.properties.label); 
            setAddresses(adresses);
        }
    };

    return (
        <div>
            <input list={randomID} className={className} value={inputAddress} onChange={e => updateAddress(e.target.value)}/>
            <datalist id={randomID} onChange={e => updateAddress(e.target.value)}>
                {addresses.map((address, index) => 
                    <option value={address} key={index}>{address}</option>
                )}
            </datalist>
        </div>
    );
}

export default AutoCompleteAddressComponent;