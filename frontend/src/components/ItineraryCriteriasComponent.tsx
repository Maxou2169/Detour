interface MustHaveElement {
  simplified_tag: string;
  period: {
    // Period in minutes
    from: number;
    to: number;
  };
  unique: boolean;
}

const mustHaveElementBuilder = () => {
  return {
    simplified_tag: "museum",
    period: {
      from: 480,
      to: 1260,
    },
    unique: false,
  };
};

interface ItineraryCriterias {
  must_have_element: MustHaveElement[];
  number_of_points: {
    from: number;
    to: number;
  };
  distance: {
    maximal_detour: number;
    distance_between_all_points: number;
  };
  activities_duration: {
    from: number;
    to: number;
  };
  importance: {
    must_have_element: number;
    number_of_points: number;
    temporal: number;
    distance: number;
    activities_duration: number;
  };
}

const itineraryCriteriasBuilder = () => {
  return {
    must_have_element: [],
    number_of_points: {
      from: 3,
      to: 5,
    },
    distance: {
      maximal_detour: 1000,
      distance_between_all_points: 1,
    },
    activities_duration: {
      from: 120,
      to: 180,
    },
    importance: {
      must_have_element: 1,
      number_of_points: 1,
      temporal: 1,
      distance: 1,
      activities_duration: 1,
    },
  };
};

interface MustHaveElementComponentProps {
  value: MustHaveElement;
  onChange: (val: MustHaveElement) => void;
  className: string;
}

const MustHaveElementComponent = ({
  value,
  onChange,
  className,
}: MustHaveElementComponentProps) => {

  const minutesToHoursMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const minutesPart = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutesPart).padStart(2, '0')}`;
  };

  const hoursMinutesToMinutes = (hoursMinutes: string) => {
    const [hours, minutes] = hoursMinutes.split(":");
    return Number.parseInt(hours) * 60 + Number.parseInt(minutes);
  };

  // simplified tags are ["restaurant", "hotel", "sport", "panorama", "historical_landmark", "museum", "plays_theater", "kids_playground"]
  return (
    <div className={className}>
      <div className="w-full flex flex-row justify-between">
        <div className="flex flex-col">
            <label className="form_label">Type</label>
            <select
                className="form_select"
            onChange={(e) =>
                onChange({ ...value, simplified_tag: e.target.value })
            }
            >
            <option value="museum">Musée</option>
            <option value="restaurant">Restaurant</option>
            <option value="hotel">Hôtel</option>
            <option value="sport">Sport</option>
            <option value="panorama">Panorama</option>
            <option value="historical_landmark">Lieu historique</option>
            <option value="plays_theater">Théâtre</option>
            <option value="kids_playground">Aire de jeux pour enfants</option>
            </select>
        </div>
        
        <div className="flex flex-col">
            <label className="form_label">Compris dans période</label>
            <div className="flex flex-row gap-3">
                <input
                type="time"
                value={minutesToHoursMinutes(value.period.from)}
                onChange={(e) => {
                  (console.log(e.target.value),
                    onChange({
                    ...value,
                    period: {
                        from: hoursMinutesToMinutes(e.target.value),
                        to: value.period.to,
                    },
                    }));
                }}
                />
                <input
                type="time"
                value={minutesToHoursMinutes(value.period.to)}
                onChange={(e) => {
                    onChange({
                    ...value,
                    period: {
                        from: value.period.from,
                        to: hoursMinutesToMinutes(e.target.value),
                    },
                    });
                }}
                />
            </div>
        </div>
        
        <div className="flex flex-col">
            <label className="form_label">Unique</label>
            <input
            type="checkbox"
            checked={value.unique}
            onChange={(e) => onChange({ ...value, unique: e.target.checked })}
            className={className}
            />
        </div>
      </div>
    </div>
  );
};

interface ItineraryCriteriasComponentProps {
  value: ItineraryCriterias;
  onChange: (val: ItineraryCriterias) => void;
  className: string;
}

const ItineraryCriteriasComponent = ({
  value,
  onChange,
  className,
}: ItineraryCriteriasComponentProps) => {
  const updateMustHaveElement = (index: number, val: MustHaveElement) => {
    onChange({
      ...value,
      must_have_element: value.must_have_element.map((el, i) =>
        i === index ? val : el
      ),
    });
  };

  const addNewMustHaveElement = () => {
    onChange({
      ...value,
      must_have_element: [...value.must_have_element, mustHaveElementBuilder()],
    });
  };

  const deleteMustHaveElement = (index: number) => {
    onChange({
      ...value,
      must_have_element: value.must_have_element.filter((el, i) => i !== index),
    });
  };

  return (
    <div className={className}>
      <div className="border-2 border-gray-200 rounded-xl px-3 py-4">
        {value.must_have_element.map((element, index) => (
          <div key={index} className="flex flex-row justify-between">
            <MustHaveElementComponent
              key={index}
              value={element}
              onChange={(val) => {
                updateMustHaveElement(index, val);
              }}
              className="w-full"
            />
            <button className="w-1/12" onClick={() => deleteMustHaveElement(index)}>🗑️</button>
          </div>
        ))}
        <div className="w-full flex flex-row justify-end px-2">
          <button
            className="border-2 border-green-600 text-green-500 rounded-md px-2 py-2"
            onClick={() => addNewMustHaveElement()}
          >
            Ajouter une activité obilgatoire
          </button>
        </div>


        <div>
          <label className="form_label">Nombre de points</label>
          <div className="flex flex-row gap-8">
            <div className="flex flex-row">
                <input
                    className="form_input_number"
                    type="number"
                    value={value.number_of_points.from}
                    onChange={(e) =>
                    onChange({
                        ...value,
                        number_of_points: {
                        from: parseInt(e.target.value),
                        to: value.number_of_points.to,
                        },
                    })
                    }
                />
                <p className="form_input_units">minimum</p>
            </div>
            <div className="flex flex-row">
                <input
                    className="form_input_number"
                    type="number"
                    value={value.number_of_points.to}
                    onChange={(e) =>
                    onChange({
                        ...value,
                        number_of_points: {
                        from: value.number_of_points.from,
                        to: parseInt(e.target.value),
                        },
                    })
                    }
                />
                <p className="form_input_units">maximum</p>
            </div>
          </div>
        </div>

        <div className="flex flex-row gap-8 mt-2">
          <div>
            <label className="form_label">Durée minimale des activités</label>
            <div className="flex flex-row">
                <input
                className="form_input_number"
                type="number"
                value={value.activities_duration.from}
                onChange={(e) =>
                    onChange({
                    ...value,
                    activities_duration: {
                        ...value.activities_duration,
                        from: Number.parseInt(e.target.value),
                    },
                    })
                }
                />
                <p className="form_input_units">minutes</p>
            </div>
          </div>
          <div>
            <label className="form_label">Durée maximale des activités</label>
            <div className="flex flex-row">
                <input
                className="form_input_number"
                type="number"
                value={value.activities_duration.to}
                onChange={(e) =>
                    onChange({
                    ...value,
                    activities_duration: {
                        ...value.activities_duration,
                        to: Number.parseInt(e.target.value),
                    },
                    })
                }
                />
                <p className="form_input_units">minutes</p>
            </div>
          </div>
        </div>

        <div>
            <div className="mt-2">
                <label className="form_label">Détour maximal</label>
                <div className="flex flex-row">
                    <input
                        className="form_input_number"
                        type="number"
                        value={value.distance.maximal_detour}
                        onChange={(e) =>
                        onChange({
                            ...value,
                            distance: {
                            maximal_detour: parseInt(e.target.value),
                            distance_between_all_points:
                                value.distance.distance_between_all_points,
                            },
                        })
                        }
                    />
                    <p className="form_input_units">km</p>
            </div>
          </div>
          <div className="mt-2">
            <label className="form_label">Distance entre les points</label>
            <div className="flex flex-row">
                <input
                    className="form_input_number"
                    type="number"
                    value={value.distance.distance_between_all_points}
                    onChange={(e) =>
                    onChange({
                        ...value,
                        distance: {
                        maximal_detour: value.distance.maximal_detour,
                        distance_between_all_points: parseInt(e.target.value),
                        },
                    })
                    }
                />
                <p className="form_input_units">km</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItineraryCriteriasComponent;
export {
  ItineraryCriteriasComponent,
  itineraryCriteriasBuilder,
  MustHaveElementComponent,
  mustHaveElementBuilder,
};
export type { ItineraryCriterias, MustHaveElement };
