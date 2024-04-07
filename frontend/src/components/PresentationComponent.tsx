import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import 'bootstrap/dist/css/bootstrap.min.css';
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
    "criterias": {
      "estimated_duration": number;
      "age_category": string;
      "numerical_interest": number;
    },
    "media_url": string
  }
const PresentationComponent= ({point}:{point:Point}) =>{
    return (  
          <Card style={{ width: '18rem'}}>
            <Card.Img variant="top" src={point.media_url} className="card-img-top"/>
            <Card.Body className="card-body">   
                <Card.Title>{point.name}</Card.Title>
                <Card.Text>
                {point.description}
                </Card.Text>
                <Button variant="success">Go</Button>
            </Card.Body>
            </Card>
          
    );
    }
    
    export default PresentationComponent;