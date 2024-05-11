"use client";
// @ts-nocheck
import React, { useState, useEffect } from "react";

interface CheckboxChipComponentProps {
    value: string;
    checked: boolean;
    onChange: (newValue : boolean) => void;
  }

  const CheckboxChipComponent = ({ value, checked, onChange } : CheckboxChipComponentProps) => {
    const [randID, setRandID] = useState<string>(Math.random().toString(36).substring(7));
    let classes = "cursor-pointer rounded-full px-4 py-2 text-md leading-none select-none "
    if (checked) {
      classes += "bg-green-600 text-gray-50"
    } else {
      classes += "bg-transparent text-gray-700 border-2 border-gray-700"
    }

    return (
        <div className="inline-flex items-center rounded-full">
          <input type="checkbox" id={randID} className="hidden" onChange={() => onChange(!checked)} />
          <label htmlFor={randID} className={classes}>{value} - {checked ? "Oui" : "Non"}</label>
        </div>
      );
    };

interface ItineraryCriterias {
        must_have_element: {
            simplified_tag: string;
            period: {
                from: number;
                to: number;
            };
            unique: boolean;
        }[];
        number_of_points: {
            from: number;
            to: number;
        };
        activities_duration: {
            from: number;
            to: number;
        };
        start_time: any;
        distance: {
            maximal_detour: number;
            distance_between_all_points: number;
        };
    }

const itineraryCriteriasItinitaliser = (): ItineraryCriterias=>{
    return{
        "must_have_element": [
            {
                "simplified_tag": "restaurant",
                "period": {
                    "from": 0,
                    "to": 0
                },
                "unique": false
            },
            {
                "simplified_tag": "sport",
                "period": {
                    "from": 0,
                    "to": 0
                },
                "unique": false
            }
        ],
        "number_of_points": {
            "from": 0,
            "to": 0
        },
        "activities_duration": {
            "from": 0,
            "to": 0
        },
        "start_time": "10/02/2024 12:05",
        "distance": {
            "maximal_detour": 0,
            "distance_between_all_points": 0
        },
        
    }
};

interface ICriteriasComponentProps {
    value: ItineraryCriterias;
    onChange: (newValue : ItineraryCriterias) => void;
    showFilter:boolean;
    setShowFilter:(value: boolean) => void;

};

const ItineraryCriteriasComponent = ({ value , onChange, showFilter, setShowFilter } : ICriteriasComponentProps) => {
    const [must_have, setMust_have] = useState(value.must_have_element);
    const [number_of_points, setNumber_of_points] = useState(value.number_of_points);
    const [activities_duration, setActivities_duration] = useState(value.activities_duration);
    const [start_time, setstart_time] = useState(value.start_time);
    const [distance, setDistance] = useState(value.distance);
    useEffect(() => {
      onChange({
        must_have_element:must_have,
        number_of_points,
        activities_duration,
        start_time,
        distance,
      });
    }, [must_have, number_of_points, activities_duration, start_time, distance]);

    const updateFrom = (activityName : any, value : any) => {
        setMust_have(prevMustHave => {
            return prevMustHave.map(item => {
                if (item.simplified_tag === activityName) {
                    return { ...item, period: { ...item.period, from: parseInt(value) } };
                }
                return item;
            });
        });
    };
    
    const updateTo = (activityName : any, value : any) => {
        setMust_have(prevMustHave => {
            return prevMustHave.map(item => {
                if (item.simplified_tag === activityName) {
                    return { ...item, period: { ...item.period, to: parseInt(value) } };
                }
                return item;
            });
        });
    };
    
    const updateUnique = (activityName : any, value : any) => {
        setMust_have(prevMustHave => {
            return prevMustHave.map(item => {
                if (item.simplified_tag === activityName) {
                    return { ...item, unique: value };
                }
                return item;
            });
        });
    };
    
    interface MustHaveComponentProps {
        activities: any[];
    }
    const MustHaveComponent = ({ activities } : MustHaveComponentProps) => {
        const activityInputs = activities.map(activity => {
            const activityName = activity.toLowerCase();
            return (
                <div className="flex flex-col mt-2" key={activityName}>
                    <label className="block text-sm text-gray-500" htmlFor={`simplified_tag_${activityName}`}>Catégorie: {activity}</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                        <CheckboxChipComponent
                            key={`checkbox_${activityName}`}
                            value={`Un ${activity}`}
                            checked={must_have.some((item) => item.simplified_tag === activityName)}
                            onChange={(v) => setMust_have(v ? [...must_have, { simplified_tag: activityName, period: { from: 0, to: 0 }, unique: false }] : must_have.filter(e => e.simplified_tag !== activityName))}
                        />
                        <label htmlFor={`from_${activityName}`}>De:</label>
                        <input
                            type="number"
                            id={`from_${activityName}`}
                            disabled={!(must_have.some((item) => item.simplified_tag === activityName))}
                            value={must_have.find(item => item.simplified_tag === activityName)?.period.from || ''}
                            onChange={(e) => updateFrom(activityName, e.target.value)}
                        />
                        <label htmlFor={`to_${activityName}`}>A:</label>
                        <input
                            type="number"
                            id={`to_${activityName}`}
                            disabled={!(must_have.some((item) => item.simplified_tag === activityName))}
                            value={must_have.find(item => item.simplified_tag === activityName)?.period.to || ''}
                            onChange={(e) => updateTo(activityName, e.target.value)}
                        />
                        <input
                            id={`uniq_${activityName}`}
                            type="checkbox"
                            disabled={!(must_have.some((item) => item.simplified_tag === activityName))}
                            checked={must_have.find(item => item.simplified_tag === activityName)?.unique || false}
                            onChange={(e) => updateUnique(activityName, e.target.checked)}
                        />
                        <label htmlFor={`uniq_${activityName}`}>Unique?</label>
                    </div>
                </div>
            );
        });
        return activityInputs;
    };
    
        
    return(
        <div className="flex flex-col text-gray-800 px-3 py-4 w-full bg-gray-50 border-gray-200 border-2 rounded-xl">
        <button onClick={()=>setShowFilter(!showFilter)} >Choisissez vos filtres</button>
        <MustHaveComponent activities={['Restaurant', 'Plage', 'Hotel']}/>
        <div className="flex flex-row gap-8">
            <div className="flex flex-col">
            <label className="block text-sm text-gray-500" htmlFor="time_from">Nombre de points minimum: </label>
            <div className="flex flex-row">
                <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_from" type="number" value={number_of_points.from} onChange={(e) => setNumber_of_points({ ...number_of_points, from: Number.parseInt(e.target.value) })} />
                <p className="text-sm text-gray-500 mt-auto pl-1">minutes</p>
            </div>
            </div>
            <div className="flex flex-col">
            <label className="block text-sm text-gray-500" htmlFor="time_to">Nombre de points maximum: </label>
            <div className="flex flex-row">
                <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_to" type="number" value={number_of_points.to} onChange={(e) => setNumber_of_points({ ...number_of_points, to: Number.parseInt(e.target.value) })} />
                <p className="text-sm text-gray-500 mt-auto pl-1">minutes</p>
                </div>
            </div>
        </div>

        <div className="flex flex-row gap-8">
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_from">Durée minimum des activités</label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_from" type="number" value={activities_duration.from} onChange={(e) => setActivities_duration({ ...activities_duration, from: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">minutes</p>
          </div>
        </div>
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_to">Durée maximum des activités</label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_to" type="number" value={activities_duration.to} onChange={(e) => setActivities_duration({ ...activities_duration, to: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">minutes</p>
          </div>
        </div>
      </div>

      <div className="flex flex-row gap-8">
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_from">Date et heure départ: </label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-38" name="time_from" type="datetime-local" value={start_time} onChange={(e) => setstart_time(start_time)} />
          </div>
        </div>
    </div>
    <div className="flex flex-row gap-8">
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_from">Détour maximum: </label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_from" type="number" value={distance.maximal_detour} onChange={(e) => setDistance({ ...distance, maximal_detour: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">km</p>
          </div>
        </div>
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_to">Distance entre tous les points: </label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_to" type="number" value={distance.distance_between_all_points} onChange={(e) => setDistance({ ...distance, distance_between_all_points: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">km</p>
          </div>
        </div>
      </div>
      <button onClick={()=>console.log(value)}> coucou</button>
    </div>
    )
}

export default ItineraryCriteriasComponent;
export { itineraryCriteriasItinitaliser };
export type { ItineraryCriterias };