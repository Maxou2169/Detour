import { ACAddrComponent, Address } from "./autocomplete_address";

interface ItineraryComponentProps {
    value: Array<Address>;
    onChange: (val :Array<Address>) => void;
    className: string;
}

const ItineraryComponent = ({value, onChange, className} : ItineraryComponentProps) => {
    const addresses = value;
    if (addresses.length == 0) {
        onChange([{label: "", coordinates : null}, {label: "", coordinates : null}, {label: "", coordinates : null}]);
    }

    const setAddressesTab = (index: number, value: Address) => {
        const newAddresses = [...addresses];
        newAddresses[index] = value;
        onChange(newAddresses);
    }

    const createNewAddress = (index : number) => {
        const newAddresses = [...addresses];
        newAddresses.splice(index, 0, {label: "", coordinates: null});
        onChange(newAddresses);
    }

    const deleteAddress = (index : number) => {
        const newAddresses = [...addresses];
        newAddresses.splice(index, 1);
        onChange(newAddresses);
    }

    const generateWholeBlock = (addr : Address, index : number) => {
        return (
            <div>
                <ACAddrComponent value={addr} onChange={value => setAddressesTab(index, value)} className={className} />
                {((index > 0) && (index <= addresses.length - 1)) ? <button onClick={() => createNewAddress(index)}>+</button> : null}
                {((index > 0) && (index < addresses.length - 1)) ? <button onClick={() => deleteAddress(index)}>X</button> : null}
            </div>
        );
    }

    return (
        <div>
            { addresses.map((address, index) => 
                generateWholeBlock(address, index)
            )}
        </div>
    );
}

export { ItineraryComponent };