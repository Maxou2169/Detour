import React, { useState }  from "react";

const FilterButton = ({showFilter, setShowFilter, 
    activityTab, setActivityTab, 
    setNumberOfPointsMin, setNumberOfPointsMax, 
    setActivityTimeMin, setActivityTimeMax,
    setDateEtHeureDepart, setDetourMax, setDistanceEntreLesPoints
}:any) => {

    const [restaurant, setRestau] = useState(false);
    const [sport, setSport] = useState(false);
    const [parc, setParc] = useState(false);
    const [plage, setPlage] = useState(false);
    const [hotel, setHotel] = useState(false);

    const updateMustHaveElement = (activity: boolean, setActivity: React.Dispatch<React.SetStateAction<boolean>>, name_activity: string) => {
        setActivity(!activity);
        console.log(activityTab);
        if (!activity){
            setActivityTab([...activityTab, { "simplified_tag": name_activity, "period": { "from":0, "to":0 }, "unique":false }]);

        } else {
            setActivityTab(activityTab.filter(x => x.simplified_tag != name_activity));
        }
    }
    const updateFrom = (name_activity:string,from:any) =>{
        let updatedActivities = [...activityTab];
        let idx = activityTab.findIndex(
            (activity) => activity.simplified_tag === name_activity
          );
        if (idx !== -1) {
            updatedActivities[idx].period.from = from;
            setActivityTab(updatedActivities);
    }};
    const updateTo = (name_activity:string,to:any) =>{
        let updatedActivities = [...activityTab];
        let idx = activityTab.findIndex(
            (activity) => activity.simplified_tag === name_activity
          );
        if (idx !== -1) {
            updatedActivities[idx].period.to = to;
            setActivityTab(updatedActivities);
    }};
    const makeUnique =(name_activity:string)=>{
        let updatedActivities = [...activityTab];
        let idx = activityTab.findIndex(
            (activity) => activity.simplified_tag === name_activity
          );
        if (idx !== -1) {
            updatedActivities[idx].unique = !updatedActivities[idx].unique;
            setActivityTab(updatedActivities);
    }};
    if (!showFilter){
        return (<button onClick={()=>setShowFilter(!showFilter)} >Ajouter des filtres d'itineraire...</button>)
    }
    else{
        return(<div>
        <button onClick={()=>setShowFilter(!showFilter)} >Choisissez vos filtres</button>
         <fieldset>
         <legend>Sur mon chemin je veux absolument...</legend>

            <input id="resto" type="checkbox" onChange={(event) => {updateMustHaveElement(restaurant, setRestau, "restaurant");}}/>
            <label htmlFor="resto">Un restaurant </label>
            <label htmlFor="fromresto">De:</label>
            <input type="number" id="fromresto" disabled={!restaurant} onChange={event=> updateFrom("restaurant",event.target.value)}/>
            <label htmlFor="toresto">A:</label>
            <input type="number" id="toresto" disabled={!restaurant} onChange={event=> updateTo("restaurant",event.target.value)}/>
            <input id="uniqres" type="checkbox" disabled={!restaurant} onChange={(event)=>{makeUnique("restaurant")}}/>
            <label htmlFor="uniqres" >Unique?</label>

            <input id="sport"type="checkbox" onChange={event=> updateMustHaveElement(sport,setSport,"sport")}/>
            <label htmlFor="sport">Un lieu sportif </label>
            <label htmlFor="fromsp">De:</label>
            <input type="number" id="fromsp" disabled={!sport} onChange={event=> updateFrom("sport",event.target.value)}/>
            <label htmlFor="tosp">A:</label>
            <input type="number" id="tosp" disabled={!sport} onChange={event=> updateTo("sport",event.target.value)}/>
            <input id="uniqres" type="checkbox" disabled={!sport} onChange={(event)=>{makeUnique("restaurant")}}/>
            <label htmlFor="uniqres">Unique?</label>

            <input id="parc"type="checkbox" onChange={event=> updateMustHaveElement(parc,setParc,"parc")}/>
            <label htmlFor="parc">Un parc </label>
            <label htmlFor="frompa">De:</label>
            <input type="number" id="frompa" disabled={!parc} onChange={event=> updateFrom("parc",event.target.value)}/>
            <label htmlFor="topa">A:</label>
            <input type="number" id="topa" disabled={!parc} onChange={event=> updateTo("parc",event.target.value)}/>
            <input id="uniqpa" type="checkbox" disabled={!parc} onChange={(event)=>{makeUnique("parc")}}/>
            <label htmlFor="uniqpa">Unique?</label>

            <input id="plage"type="checkbox" onChange={event=> updateMustHaveElement(plage,setPlage,"plage")}/>
            <label htmlFor="plage">Une plage</label>
            <label htmlFor="frompl">De:</label>
            <input type="number" id="frompl"disabled={!plage} onChange={event=> updateFrom("plage",event.target.value)}/>
            <label htmlFor="topl">A:</label>
            <input type="number" id="topl"disabled={!plage} onChange={event=> updateTo("plage",event.target.value)}/>
            <input id="uniqpl" type="checkbox" disabled={!plage} onChange={(event)=>{makeUnique("plage")}}/>
            <label htmlFor="uniqpl">Unique?</label>

            <input id="hotel"type="checkbox" onChange={event=> updateMustHaveElement(hotel,setHotel,"hotel")}/>
            <label htmlFor="hotel">Un hotel </label>
            <label htmlFor="fromho">De:</label>
            <input type="number" id="fromho" disabled={!hotel} onChange={event=> updateFrom("hotel",event.target.value)}/>
            <label htmlFor="toho">A:</label>
            <input type="number" id="toho" disabled={!hotel} onChange={event=> updateTo("hotel",event.target.value)}/>
            <input id="uniqho" type="checkbox" disabled={!hotel} onChange={(event)=>{makeUnique("hotel")}}/>
            <label htmlFor="uniqho">Unique?</label>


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