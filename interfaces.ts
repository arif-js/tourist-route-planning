export interface GoogleMapsLoader {
    isLoaded: boolean;
}

export interface PlaceType {
    title: string;
    type: string;
    searchKey: string;
    suitability: string;
}

export interface MarkerInfo {
    place_id: string;
    geometry: {
        location: google.maps.LatLng;
    };
    name: string;
}
  