import { AutocompleteAddressComponent, Address } from "./AutocompleteAddressComponents";

interface ItineraryComponentProps {
    value: Array<Address>;
    onChange: (val :Array<Address>) => void;
    className: string;
}

const ItineraryComponent = ({value, onChange, className} : ItineraryComponentProps) => {
    const addresses = value;
    if (addresses.length == 0) {
        onChange([{label: "", coordinates : null}, {label: "", coordinates : null}]);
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

    const moveUp = (index: number) => {
        if (index <= 0) return;
        
        const newAddresses = [...addresses];
        const temp = newAddresses[index - 1];
        newAddresses[index - 1] = newAddresses[index];
        newAddresses[index] = temp;
        
        onChange(newAddresses);
    };

    const moveDown = (index: number) => {
        if (index >= addresses.length - 1 || index < 0) return;
        
        const newAddresses = [...addresses];
        const temp = newAddresses[index + 1];
        newAddresses[index + 1] = newAddresses[index];
        newAddresses[index] = temp;
        
        onChange(newAddresses);
    };

    const generateWholeBlock = (addr : Address, index : number) => {
        return (
            <div className="w-full relative my-1" key={index}>
                <AutocompleteAddressComponent value={addr} onChange={value => setAddressesTab(index, value)} className="text-black bg-slate-50 w-full h-10 border-slate-300 border-2 rounded-md px-1" />
                <button className="absolute -right-4 -bottom-4 w-8 h-8 bg-green-600 text-while text-xl rounded-full text-center z-50" onClick={() => createNewAddress(index)}>+</button>
                {((index > 0) && (index < addresses.length - 1)) ? <button className="text-gray-600 bg-transparent absolute right-6 bottom-2 z-50" onClick={() => deleteAddress(index)}>🗑️</button> : null}
                {index > 0 && (
                    <button className="text-gray-600 bg-transparent absolute right-16 bottom-2 z-50" onClick={() => moveUp(index)}>↑</button>
                )}
                {index < addresses.length - 1 && (
                    <button className="text-gray-600 bg-transparent absolute right-20 bottom-2 z-50" onClick={() => moveDown(index)}>↓</button>
                )}
            </div>
        );
    }

    return (
        <div className={className}>
            { addresses.map((address, index) => 
                generateWholeBlock(address, index)
            )}
        </div>
    );
}

export { ItineraryComponent };