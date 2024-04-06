import React from  "react";
const SubmitItinerary = ({activityTab,numberOfPointsMin,numberOfPointsMax,activityTimeMax,activityTimeMin,dateEtHeureDepart,detourMax,distanceEntreLesPoints}:any) => {
    const generateAllItinaryCriteria=()=>{
        const bigjsonsmr = {
            "must_have_element": activityTab,
            "number_of_points":{
                "from": numberOfPointsMin,
                "to": numberOfPointsMax,
            },
            "activity_duration":{
                "from": activityTimeMin,
                "to": activityTimeMax,
            },
            "start_time":dateEtHeureDepart,
            "distance":{
                "maximal_detour":detourMax,
                "distance_between_all_points":distanceEntreLesPoints
            }
        }
        console.log(bigjsonsmr);
    }

    return(
        <button id="submit" onClick={()=>generateAllItinaryCriteria()}>Soumettre</button>
    )
}
export {SubmitItinerary};