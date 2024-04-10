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
        
            if (apiRequestContent.features && apiRequestContent.features.length > 0) {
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
        <div style={{position: 'relative'}}>
            <input list={randomID} className={className} value={value.label} onChange={e => onChange(findAddressObjectByLabel(e.target.value))}/>
            <span style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', color: 'gray'}}>{'Entrez une adresse...'}</span>
            <datalist id={randomID} onChange={e => onChange(findAddressObjectByLabel(e.target.value))}>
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
