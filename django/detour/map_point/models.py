from mongoengine import *

def validation_list_not_empty(v):
    if v is None or len(v) == 0:
        raise ValidationError("List should not be empty")

class TimeInfos(EmbeddedDocument):
    validFrom = DateField()
    validThrough = DateField()
    opens = DateTimeField()
    closes = DateTimeField()
    dayOfWeek = ListField(StringField())

class ContactInfos(EmbeddedDocument):
    phone = StringField()
    email = StringField()

class PriceInformations(EmbeddedDocument):
    min_price = FloatField()
    max_price = FloatField()
    currency = StringField()

class LocationInformations(EmbeddedDocument):
    coordinates = GeoPointField()
    address = StringField()

class Review(EmbeddedDocument):
    rating = IntField()
    type = StringField()

class DataPoint(Document):
    name = StringField(required=True)
    types = ListField(StringField(), validation=validation_list_not_empty)
    location = EmbeddedDocumentField(LocationInformations, required=True)

    description = StringField()
    contact_infos = EmbeddedDocumentField(ContactInfos)
    dates = ListField(EmbeddedDocumentField(TimeInfos))
    media_url = StringField()
    review = EmbeddedDocumentField(Review)

    meta = {"allow_inheritance": True}

class Place(DataPoint):
    pass

class TimeBoundPoint(DataPoint):
    dates = ListField(EmbeddedDocumentField(TimeInfos), validation=validation_list_not_empty)
    prices = EmbeddedDocumentField(PriceInformations)
    
    meta = {"allow_inheritance": True}

class Product(TimeBoundPoint):
    pass

class Event(TimeBoundPoint):
    pass