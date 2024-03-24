import BoutonPlus from "./BoutonPlus";
import AddressInput from "./AddressInput";
import Croix from "./Croix";
import AutoCompleteAddressComponent from "./autocomplete_address";
import react, { useState } from "react";
import Home from "./page";
import BoutonGo from "./BoutonGo"

export default function Itineraire(){
    const [cachePremierBouton, setCachePremierBouton] = useState(false);
    const [cacheSecondBouton, setCacheSecondBouton] = useState(false);
    const [cacheTroisiemeBouton, setCacheTroisiemeBouton] = useState(false);
    const [inputAddress, setInputAddress] = useState("");
    const [addresses, setAddresses] = useState([]);
    const [addressesTab, setAddressesTab] =useState([]);
    console.log("Contenu de addressesTab :", addressesTab);


    if(!cachePremierBouton){
        return(
            <div>
            <AutoCompleteAddressComponent className="" addresses={addresses} setAddresses={setAddresses} addressesTab={addressesTab} setAddressesTab={setAddressesTab}/>
            <BoutonPlus cacheBouton={(cachePremierBouton)} setCacheBouton={setCachePremierBouton} className="" addresses={addresses} setAddresses={setAddresses}/>
            <AutoCompleteAddressComponent className="" addresses={addresses} setAddresses={setAddresses} addressesTab={addressesTab} setAddressesTab={setAddressesTab}/>
            <BoutonGo/>
            </div>
            
        )
    }
    else{
        return(
            <div>
                <AutoCompleteAddressComponent className="" addresses={addresses} setAddresses={setAddresses} addressesTab={addressesTab} setAddressesTab={setAddressesTab}/>
                <BoutonPlus cacheBouton={(cacheSecondBouton)} setCacheBouton={setCacheSecondBouton} className="" addresses={addresses} setAddresses={setAddresses}/>
                <div><AutoCompleteAddressComponent className="" addresses={addresses} setAddresses={setAddresses} addressesTab={addressesTab} setAddressesTab={setAddressesTab}/><Croix setState={setCachePremierBouton}/></div>
                <BoutonPlus cacheBouton={(cacheTroisiemeBouton)} setCacheBouton={setCacheTroisiemeBouton} className="" addresses={addresses} setAddresses={setAddresses}/>
                <AutoCompleteAddressComponent className="" addresses={addresses} setAddresses={setAddresses} addressesTab={addressesTab} setAddressesTab={setAddressesTab}/>
                <BoutonGo/>
            </div>
        )
    }
}
