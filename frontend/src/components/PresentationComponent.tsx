import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import 'bootstrap/dist/css/bootstrap.min.css';
import React from 'react';
export interface Point {
    "_id": {
      "$oid": string;
    },
    "_cls": string;
    "name": string;
    "types": string[];
    "location": {
      "coordinates": {
        "type": string;
        "coordinates": number[];
      },
      "address": string;
    },
    "description": string;
    "dates": {
      "validFrom": {
        "$date": string;
      },
      "validThrough": {
        "$date": string;
      },
      "opens": {
        "$date": string;
      },
      "closes": {
        "$date": string;
      },
      "dayOfWeek": string[];
    }[];
    "review": {
      "rating": number;
      "type": string;
    }|null
    "criterias": {
      "estimated_duration": number;
      "age_category": string;
      "numerical_interest": number;
    }|null,
    "media_url": string|null
  }
const PresentationComponent= ({point} : {point:Point}) =>{
    return (
      <div className='w-96'>
          <Card style={{ width: '100%'}}>
            {point.media_url !== undefined && point.media_url !== "" ? 
              <Card.Img variant="top" src={point.media_url} className="card-img-top"/> :
              null
            }
            <Card.Body className="card-body">
                <Card.Title>{point.name}</Card.Title>
                <Card.Text>
                {point.description}
                </Card.Text>
            </Card.Body>
            </Card>
      </div>
          
    );
    }
    
    export default PresentationComponent;