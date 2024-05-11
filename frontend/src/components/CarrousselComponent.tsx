import Carousel from 'react-bootstrap/Carousel';
import PresentationComponent, {Point} from "./PresentationComponent"
import ShowPointItineraryComponent from './ShowPointItineraryComponent';

const CarrousselComponent = ({ pointList }: { pointList: Point[] }) => {
  return (
    <div style={{display: 'flex', justifyContent: 'center'}}>
    <Carousel className="inline-flex items-center rounded-full">
      {pointList.map((p : Point, idx : number) =>
        <Carousel.Item key={idx}>
          <PresentationComponent point={p}/>
          <Carousel.Caption>
          </Carousel.Caption>
        </Carousel.Item>
      )}
    </Carousel>
    </div>
  );
};
export default CarrousselComponent;