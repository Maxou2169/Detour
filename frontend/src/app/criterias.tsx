// @ts-nocheck
"use client";
import React, { useState, useEffect } from "react";
import MultiRangeSlider from "./multiRangeSlider/multiRangeSlider";

const CriteriasComponent = ({ className , onChange }) => {
  const [dureeMin, setDureeMin] = useState("0");
  const [dureeMax, setDureeMax] = useState("2400");
  const [categorie, setCategorie] = useState("adult");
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
      },*/
    })
  };
  

  return (
    <div>
      <label htmlFor="dureemin">Choissiez une durée minimum :</label>
        <input type="number" id="dureemin" name="dureemin" min="0" onChange={handleDureeChangeMin}required></input>
      <label htmlFor="dureemax">Choissiez une durée minimum :</label>
        <input type="number" id="dureemax" name="dureemax" max="2400" onChange={handleDureeChangeMax} required></input>
      <label htmlFor="categorie">Choisissez une catégorie :</label>
      <select id="categorie" name="categorie" onChange={handleCategorieChange} defaultValue="adult">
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

export default CriteriasComponent;
