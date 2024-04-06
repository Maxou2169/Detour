interface MustHaveElement {
    simplified_tag: string;
    period: { // Period in minutes
        from: number,
        to: number
    };
    unique: boolean;
};

const mustHaveElementBuilder = () => {
    return {
        simplified_tag: "museum",
        period: {
            from: 480,
            to: 1260
        },
        unique: false
    };
}

interface ItineraryCriterias {
    must_have_element : MustHaveElement[];
    number_of_points: {
        from: number,
        to: number
    };
    temporal: {
        start_time: Date,
        stop_time: Date,
        detour_duration: number
    };
    distance: {
        maximal_detour: number,
        distance_between_all_points: number
    };
    importance : {
        must_have_element: number,
        number_of_points: number,
        temporal: number,
        distance: number
    }
};

const itineraryCriteriasBuilder = () => {
    return {
        must_have_element: [],
        number_of_points: {
            from: 5,
            to: 5
        },
        temporal: {
            start_time: new Date(),
            stop_time: new Date(),
            detour_duration: 120
        },
        distance: {
            maximal_detour: 1000,
            distance_between_all_points: 1
        },
        importance: {
            must_have_element: 1,
            number_of_points: 1,
            temporal: 1,
            distance: 1
        }
    };
}

interface MustHaveElementComponentProps {
    value: MustHaveElement;
    onChange: (val: MustHaveElement) => void;
    className: string;
}

const MustHaveElementComponent = ({value, onChange, className}: MustHaveElementComponentProps) => {
    const minutesToHoursMinutes = (minutes: number) => {
        return `${Math.floor(minutes / 60)}:${minutes % 60}`
    }
    
    const hoursMinutesToMinutes = (hoursMinutes: string) => {
        const [hours, minutes] = hoursMinutes.split(":");
        return parseInt(hours) * 60 + parseInt(minutes);
    }

    // simplified tags are ["restaurant", "hotel", "sport", "panorama", "historical_landmark", "museum", "plays_theater", "kids_playground"]
    return (
        <div className={className}>
            <label>Tag simplifié</label>
            <select onChange={(e) => onChange({...value, simplified_tag: e.target.value})}>
                <option value="museum">Musée</option>
                <option value="restaurant">Restaurant</option>
                <option value="hotel">Hôtel</option>
                <option value="sport">Sport</option>
                <option value="panorama">Panorama</option>
                <option value="historical_landmark">Lieu historique</option>
                <option value="plays_theater">Théâtre</option>
                <option value="kids_playground">Aire de jeux pour enfants</option>
            </select>

            <label>Période</label>
            <input type="time" value={minutesToHoursMinutes(value.period.from)} onChange={(e) => {
                onChange({...value, period: {from: hoursMinutesToMinutes(e.target.value), to: value.period.to}});
            }} />
            <input type="time" value={minutesToHoursMinutes(value.period.to)} onChange={(e) => {
                onChange({...value, period: {from: value.period.from, to: hoursMinutesToMinutes(e.target.value)}});
            }}/>

            <label>Unique</label>
            <input type="checkbox" checked={value.unique} onChange={(e) => onChange({...value, unique: e.target.checked})} className={className} />
        </div>
    )
}

interface ItineraryCriteriasComponentProps {
    value: ItineraryCriterias;
    onChange: (val :ItineraryCriterias) => void;
    className: string;
}

const ItineraryCriteriasComponent = ({value, onChange, className}: ItineraryCriteriasComponentProps) => {
    const updateMustHaveElement = (index: number, val: MustHaveElement) => {
        onChange({...value, must_have_element: value.must_have_element.map((el, i) => i === index ? val : el)});
    }

    const addNewMustHaveElement = () => {
        onChange({...value, must_have_element: [...value.must_have_element, mustHaveElementBuilder()]});
    }

    const deleteMustHaveElement = (index: number) => {
        onChange({...value, must_have_element: value.must_have_element.filter((el, i) => i !== index)});
    }


    return (
        <div className={className}>
            {value.must_have_element.map((element, index) => (
                <>
                    <MustHaveElementComponent key={index} value={element} onChange={(val) => {updateMustHaveElement(index, val)}} className=""/>
                    <button onClick={() => deleteMustHaveElement(index)}>-</button>
                </>
            ))}
            <button onClick={() => addNewMustHaveElement()}>+</button>

            <label>Nombre de points</label>
            <input type="number" value={value.number_of_points.from} onChange={(e) => onChange({...value, number_of_points: {from: parseInt(e.target.value), to: value.number_of_points.to}})} />
            <input type="number" value={value.number_of_points.to} onChange={(e) => onChange({...value, number_of_points: {from: value.number_of_points.from, to: parseInt(e.target.value)}})} />

            <label>Durée maximale du détour</label>
            <input type="number" value={value.temporal.detour_duration} onChange={(e) => onChange({...value, temporal: {...value.temporal, detour_duration: Number.parseInt(e.target.value)}})} />
        
            <label>Détour maximal en km</label>
            <input type="number" value={value.distance.maximal_detour} onChange={(e) => onChange({...value, distance: {maximal_detour: parseInt(e.target.value), distance_between_all_points: value.distance.distance_between_all_points}})} />
            <label>Distance entre les points</label>
            <input type="number" value={value.distance.distance_between_all_points} onChange={(e) => onChange({...value, distance: {maximal_detour: value.distance.maximal_detour, distance_between_all_points: parseInt(e.target.value)}})} />
        </div>
    )
}

export default ItineraryCriteriasComponent;
export {ItineraryCriteriasComponent,  itineraryCriteriasBuilder, MustHaveElementComponent, mustHaveElementBuilder};
export type {ItineraryCriterias, MustHaveElement};