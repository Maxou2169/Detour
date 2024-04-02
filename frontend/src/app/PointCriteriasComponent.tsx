"use client";
import React, { useState, useEffect } from "react";
import MultiRangeSlider from "./multiRangeSlider/multiRangeSlider";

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

interface PointCriterias {
  estimated_duration: {
    from: number;
    to: number;
  },
  age_category: string[],
  tags: string[] | undefined, // thats a whitelist
  numerical_interest: {
    from: number;
    to: number;
  },
  price: {
    from: number;
    to: number;
  }
};

const pointCriteriasInitialiser = () : PointCriterias => {
  return {
    estimated_duration: {
      from: 0,
      to: 180,
    },
    age_category: ["baby"],
    tags: ["restaurant", "hotel", "sport", "panorama", "historical_landmark", "museum", "plays_theater", "kids_playground"],
    numerical_interest: {
      from: 0,
      to: 1,
    },
    price: {
      from: 0,
      to: 100,
    },
  };
}

interface PCriteriasComponentProps {
  value: PointCriterias;
  onChange: (newValue : PointCriterias) => void;
};

const PointCriteriasComponent = ({ value , onChange } : PCriteriasComponentProps) => {
  const [estimated_duration, setEstimated_duration] = useState(value.estimated_duration);
  const [age_category, setAge_category] = useState<string>(value.age_category[0]);
  const [simplified_tag, setSimplified_tag] = useState(value.tags);
  const [numerical_interest, setNumerical_interest] = useState(value.numerical_interest);
  const [price, setPrice] = useState(value.price);

  useEffect(() => {
    onChange({
      estimated_duration,
      age_category: [age_category],
      tags: simplified_tag,
      numerical_interest,
      price,
    });
  }, [estimated_duration, age_category, simplified_tag, numerical_interest, price]);

  return (
    <div className="flex flex-col text-gray-800 px-3 py-4 w-full bg-gray-50 border-gray-200 border-2 rounded-xl">
      <div className="flex flex-row gap-8">
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_from">Durée minimum</label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_from" type="number" value={estimated_duration.from} onChange={(e) => setEstimated_duration({ ...estimated_duration, from: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">minutes</p>
          </div>
        </div>
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_to">Durée maximum</label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_to" type="number" value={estimated_duration.to} onChange={(e) => setEstimated_duration({ ...estimated_duration, to: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">minutes</p>
          </div>
        </div>
      </div>

      <div className="flex flex-row gap-8 mt-2">
        <div className="flex flex-col">
          <label className="block text-sm text-gray-500" htmlFor="time_from">Prix maximum</label>
          <div className="flex flex-row">
            <input className="appearance-none border-2 border-gray-500 rounded-md px-2 pl-2 mt-1 max-w-32" name="time_from" type="number" value={price.to} onChange={(e) => setPrice({ ...price, to: Number.parseInt(e.target.value) })} />
            <p className="text-sm text-gray-500 mt-auto pl-1">€</p>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col mt-2">
        <label className="block text-sm text-gray-500" htmlFor="age_category">Catégorie d&apos;âge</label>
        <div className="relative w-1/4">
        <select className="appearance-none pt-1 bg-gray-200 text-gray-800 rounded-md px-2 pl-2 text-lg" name="age_category" value={age_category} onChange={(e) => setAge_category(e.target.value)}>
          <option value="baby">Bébé</option>
          <option value="child">Enfant</option>
          <option value="teenager">Adolescent</option>
          <option value="adult">Adulte</option>
          <option value="senior">Sénior</option>
        </select>
        <p className="absolute right-2 bottom-1 text-gray-500 ">🔽</p>
        </div>
      </div>

      <div className="flex flex-col mt-2">
        <label className="block text-sm text-gray-500" htmlFor="simplified_tag">Catégories</label>
        <div className="flex flex-wrap gap-2 mt-1">
          <CheckboxChipComponent key="restaurant" value="Restaurant" checked={simplified_tag.includes("restaurant")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "restaurant"] : simplified_tag.filter(e => e !== "restaurant"))} />
          <CheckboxChipComponent key="hotel" value="Hôtel" checked={simplified_tag.includes("hotel")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "hotel"] : simplified_tag.filter(e => e !== "hotel"))} />
          <CheckboxChipComponent key="sport" value="Sport" checked={simplified_tag.includes("sport")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "sport"] : simplified_tag.filter(e => e !== "sport"))} />
          <CheckboxChipComponent key="panorama"value="Panorama" checked={simplified_tag.includes("panorama")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "panorama"] : simplified_tag.filter(e => e !== "panorama"))} />
          <CheckboxChipComponent key="historical" value="Site historique" checked={simplified_tag.includes("historical_landmark")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "historical_landmark"] : simplified_tag.filter(e => e !== "historical_landmark"))} />
          <CheckboxChipComponent key="museum" value="Musée" checked={simplified_tag.includes("museum")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "museum"] : simplified_tag.filter(e => e !== "museum"))} />
          <CheckboxChipComponent key="theater" value="Théâtre" checked={simplified_tag.includes("plays_theater")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "plays_theater"] : simplified_tag.filter(e => e !== "plays_theater"))} />
          <CheckboxChipComponent key="child_playground" value="Aire de jeux pour enfants" checked={simplified_tag.includes("kids_playground")} onChange={(v) => setSimplified_tag(v ? [...simplified_tag, "kids_playground"] : simplified_tag.filter(e => e !== "kids_playground"))} />
        </div>
      </div>
    </div>
  );
}

/*
const PointCriteriasComponent = ({ className , onChange }) => {
  const [dureeMin, setDureeMin] = useState("0");
  const [dureeMax, setDureeMax] = useState("2400");
  const [categorie, setCategorie] = useState("baby");
  const [tag, setTag] = useState([]);
  const [prix, setPrix] = useState({ min: 0, max: 2400 });

  const handleCategorieChange = (event) => {
    setCategorie(event.target.value);
    generateCriterias();
  };

  function handleTagsChange(event) {
    const { value, checked } = event.target;
    if (checked) {
      setTag(prevTags => [...prevTags, value]); // Ajoute l'élément au tableau
    } else {
      setTag(prevTags => prevTags.filter(tag => tag !== value)); // Supprime l'élément du tableau
    }
    generateCriterias();
  }

  const handleDureeChangeMin = (event) => {
    const { value } = event.target;
    setDureeMin(value);
    generateCriterias();
  }

  const handleDureeChangeMax = (event) => {
    const { value } = event.target;
    setDureeMax(value);
    generateCriterias();
  }

  useEffect(() => {
    generateCriterias();
  }, [dureeMin, dureeMax, categorie, tag]); // Cette fonction est appelée chaque fois que duree, categorie ou tag changent
  

  const generateCriterias = () => {
    onChange({
      estimated_duration: {
        from: parseInt(dureeMin),
        to: parseInt(dureeMax),
      },
      age_category: [categorie],
      simplified_tag: tag,
      numerical_interest: {
        from: 0,
        to: 1,
      },
      /*price: {
        from: prix.min,
        to: prix.max,
      },*//*
    })
  };
  

  return (
    <div>
      <label htmlFor="dureemin">Choissiez une durée minimum :</label>
        <input type="number" id="dureemin" name="dureemin" min="0" onChange={handleDureeChangeMin}required></input>
      <label htmlFor="dureemax">Choissiez une durée minimum :</label>
        <input type="number" id="dureemax" name="dureemax" max="2400" onChange={handleDureeChangeMax} required></input>
      <label htmlFor="categorie">Choisissez une catégorie :</label>
      <select id="categorie" name="categorie" onChange={handleCategorieChange}>
        <option value="baby">Bébé</option>
        <option value="child">Enfant</option>
        <option value="teenager">Adolescent</option>
        <option value="adult">Adulte</option>
        <option value="senior">Sénior</option>
      </select>
      <label>Choisissez un ou plusieurs tags :</label><br/>
        <input type="checkbox" id="restaurant" name="tags" value="restaurant" onChange={handleTagsChange}/>
        <label htmlFor="restaurant">Restaurant</label><br/>
        <input type="checkbox" id="hotel" name="tags" value="hotel" onChange={handleTagsChange}/>
        <label htmlFor="hotel">Hôtel</label><br/>
        <input type="checkbox" id="sport" name="tags" value="sport" onChange={handleTagsChange}/>
        <label htmlFor="sport">Sport</label><br/>
        <input type="checkbox" id="panorama" name="tags" value="panorama" onChange={handleTagsChange}/>
        <label htmlFor="panorama">Panorama</label><br/>
        <input type="checkbox" id="historical_landmark" name="tags" value="historical_landmark" onChange={handleTagsChange}/>
        <label htmlFor="historical_landmark">Site historique</label><br/>
        <input type="checkbox" id="museum" name="tags" value="museum" onChange={handleTagsChange}/>
        <label htmlFor="museum">Musée</label><br/>
        <input type="checkbox" id="plays_theater" name="tags" value="plays_theater" onChange={handleTagsChange}/>
        <label htmlFor="plays_theater">Théâtre</label><br/>
        <input type="checkbox" id="kids_playground" name="tags" value="kids_playground" onChange={handleTagsChange}/>
        <label htmlFor="kids_playground">Aire de jeux pour enfants</label><br/>
      <br />

      <label htmlFor="prix">Choisissez une catégorie :</label>
    </div>
  );
};
*/
export default PointCriteriasComponent;
export { pointCriteriasInitialiser };
export type { PointCriterias };