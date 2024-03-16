import React, { useState } from 'react';
import AddressInput from './AddressInput';
import Croix from './Croix';
import AutoCompleteAddressComponent from './autocomplete_address';
function BoutonPlus({cacheBouton, setCacheBouton, className, addresses, setAddresses}) {
    return (
        <div>
            {cacheBouton ? (
                <div><AutoCompleteAddressComponent className={className} addresses={addresses} setAddresses={setAddresses}/><Croix setState={setCacheBouton}/></div>
            ) : (
                <button onClick={() => setCacheBouton(true)}>+</button>
            )}
        </div>
    );
}

export default BoutonPlus;
