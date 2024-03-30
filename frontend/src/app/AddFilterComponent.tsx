import React, { useState }  from "react";

const FilterButton = ({showFilter, setShowFilter, 
    activityTab, setActivityTab, 
    setNumberOfPointsMin, setNumberOfPointsMax, 
    setActivityTimeMin, setActivityTimeMax,
    setDateEtHeureDepart, setDetourMax, setDistanceEntreLesPoints
}) => {

    const [restaurant, setRestau] = useState(false);
    const [sport, setSport] = useState(false);
    const [parc, setParc] = useState(false);
    const [plage, setPlage] = useState(false);
    const [hotel, setHotel] = useState(false);

    const updateMustHaveElement = (activity: boolean, setActivity: React.Dispatch<React.SetStateAction<boolean>>, name_activity: string) => {
        console.log(activityTab);
        setActivity(!activity);
        if (!activity){
            setActivityTab([...activityTab, name_activity]);
        }
        else{

            setActivityTab(activityTab.filter(x=>x!=name_activity));
        }
    }

    if (!showFilter){
        return (<button onClick={()=>setShowFilter(!showFilter)} >Ajouter des filtres d"itineraire...</button>)
    }
    else{
        return(<div>
        <button onClick={()=>setShowFilter(!showFilter)} >Choisissez vos filtres</button>
         <fieldset>
         <legend>Sur mon chemin je veux absolument...</legend>

            <input id="resto" type="checkbox" onChange={event=> updateMustHaveElement(restaurant,setRestau,"restaurant")}/>
            <label htmlFor="resto">Un restaurant </label>

            <input id="sport"type="checkbox" onChange={event=> updateMustHaveElement(sport,setSport,"sport")}/>
            <label htmlFor="sport">Un lieu sportif </label>

            <input id="parc"type="checkbox" onChange={event=> updateMustHaveElement(parc,setParc,"parc")}/>
            <label htmlFor="parc">Un parc </label>

            <input id="plage"type="checkbox" onChange={event=> updateMustHaveElement(plage,setPlage,"plage")}/>
            <label htmlFor="plage">Une plage nudiste </label>

            <input id="hotel"type="checkbox" onChange={event=> updateMustHaveElement(hotel,setHotel,"hotel")}/>
            <label htmlFor="hotel">Un hotel </label>


            <button onClick={console.log(activityTab)} ></button>
            </fieldset>
         
         <fieldset>
         <legend>Nombre de lieux que je veux visiter:</legend>
         <label htmlFor="min">Min:</label>
         <input type="number" id="min" placeholder="2" onChange={event=> setNumberOfPointsMin(event.target.value)}/>
         <label htmlFor="max">Max:</label>
         <input type="number" id="max" placeholder="14"onChange={event=> setNumberOfPointsMax(event.target.value)}/>
            </fieldset>

        <fieldset>
         <legend>Temps que je veux passer sur chaque activité: (en minutes)</legend>
         <label htmlFor="from">De:</label>
         <input type="number" id="from" placeholder="25" onChange={event=> setActivityTimeMin(event.target.value)}/>

         <label htmlFor="to">à:</label>
         <input type="number" id="to" placeholder="160" onChange={event=> setActivityTimeMax(event.target.value)}/>
            </fieldset>

            <fieldset>
            <label htmlFor="date">Date et heure de départ:</label>
            <input type="datetime-local" id="date" onChange={event=> setDateEtHeureDepart(event.target.value)}/>

            <label htmlFor="detourmax">Détour maximal: (en km)</label>
            <input type="number" id="detourmax" placeholder="25" onChange={event=> setDetourMax(event.target.value)}/>

            <label htmlFor="distance_entre_les_points">Distance max entre les points: (en km)</label>
            <input type="number" id="distance_entre_les_point" placeholder="100" onChange={event=> setDistanceEntreLesPoints(event.target.value)}/>
            </fieldset>


</div>
        )
    }
    };
export {FilterButton};