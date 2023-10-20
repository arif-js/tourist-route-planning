import React, { useCallback, useState } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  InfoWindow,
  Marker,
  DirectionsRenderer,
  Polyline,
} from "@react-google-maps/api";
import { Alert, Box, CircularProgress, IconButton } from "@mui/material";

import MarkerInfoWindow from "./MarkerInfoWindow";
import CloseIcon from '@mui/icons-material/Close';
import AddRoadIcon from '@mui/icons-material/AddRoad';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { drawCircle, findDistance, findingRouteAndDistance } from "../utils";
import { GoogleMapsLoader, MarkerInfo, PlaceType } from "../interfaces";
import { SearchBox } from "./SearchBox";
import EastIcon from '@mui/icons-material/East';
import Image from "next/image";

const containerStyle = {
  width: "100%",
  height: "450px",
};

const mapCenter = {
  lat: 39.3999,
  lng: 8.2245,
};
const mapZoom = 4;

function MapComponent(props) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<MarkerInfo[]>([]);

  const [showInfoWindow, setShowInfoWindow] = useState<{ [key: string]: boolean }>({});
  const [showSearchedPlaceInfoWindow, setShowSearchedPlaceInfoWindow] =
    useState<boolean>(false);
  const [showFromPlaceInfoWindow, setShowFromPlaceInfoWindow] = useState<boolean>(false);

  const [radius, setRadius] = useState<number>(500);
  const [text, setText] = React.useState<string>("");
  const [formPlaceText, setFormPlaceText] = React.useState<string>("");

  const [selectedPlace, setSelectedPlace] = useState<PlaceType>({
    title: 'Museums',
    type: 'museum',
    searchKey: 'museum',
    suitability: 'both',
  });
  const [circle, setCircle] = useState<google.maps.Circle | null>(null);
  const [searchedPlace, setSearchedPlace] = useState<google.maps.LatLngLiteral | null>(null);
  const [fromPlace, setFromPlace] = useState<google.maps.LatLngLiteral | null>(null);
  const [tempSearchedPlace, setTempSearchedPlace] = React.useState<google.maps.LatLngLiteral | null>(null);
  const [tempFromPlace, setTempFromPlace] = React.useState<google.maps.LatLngLiteral | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [directions, setDirections] = useState<any>(null);
  const [destinationName, setDestinationName] = useState<string>('');
  const [destinationCoordinate, setDestinationCoordinate] = useState<google.maps.LatLngLiteral | null>(null);
  const [estimatedDistanceCalculation, setEstimatedDistanceCalculation] = useState<any>('Could not find the correct distance');
  const [sourceName, setSourceName] = useState<string>('');

  const { isLoaded }: GoogleMapsLoader = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY || '',
    libraries: ["places", "geometry"],
  });

  const onLoad = useCallback(function callback(map: google.maps.Map) {
    map.setCenter(new google.maps.LatLng(mapCenter));
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map: google.maps.Map) {
    setMap(null);
  }, []);

  function performSearch() {
    setDirections([]);
    setLoading(true);
    setMarkers([]);
    setShowInfoWindow({});
    setShowFromPlaceInfoWindow(false);
    setShowSearchedPlaceInfoWindow(false);
    if (circle) circle.setMap(null);

    setSearchedPlace({ ...tempSearchedPlace });
    setFromPlace({ ...tempFromPlace });
    const location = tempSearchedPlace;

    if (map) {
      const placesService = new google.maps.places.PlacesService(map);
      const centerLocation = new google.maps.LatLng(location.lat, location.lng);
      const request = {
        location: centerLocation,
        radius: radius,
        query: selectedPlace.searchKey,
        type: selectedPlace.type,
        fields: ['place_id', 'name'],
      };

      const totalPlacesFound = 0;
      const initialMarkers: MarkerInfo[] = [];
      fetchPlacesAndDetails(request, placesService, centerLocation, totalPlacesFound, initialMarkers, setMarkers);
      setSourceName(formPlaceText);
      setDestinationName(text);
      setDestinationCoordinate(location);

      findingRouteAndDistance(tempFromPlace, location, setDirections);
      const d = findDistance(tempFromPlace, location);
      setEstimatedDistanceCalculation(d);
      drawCircle(map, radius, location, setCircle, tempFromPlace);
    }
  }

  async function fetchDetails(index: number, results: any[], request: any, placesService: google.maps.places.PlacesService, centerLocation: google.maps.LatLng, totalPlacesFound: number, markers: MarkerInfo[], setMarkers: React.Dispatch<React.SetStateAction<MarkerInfo[]>>, m: MarkerInfo[], pagination: any) {
    if (index < results.length) {
      const distance = google.maps.geometry.spherical.computeDistanceBetween(results[index].geometry.location, centerLocation);

      if (distance < request.radius && !results[index]?.permanently_closed) {
        const placeDetailsRequest = {
          placeId: results[index].place_id,
          fields: ['name', 'formatted_address', 'rating', 'user_ratings_total', 'photos']
        };
        placesService.getDetails(placeDetailsRequest, (placeDetails, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK) {
            const finalPlaceDetails = { ...results[index], ...placeDetails };
            m.push(finalPlaceDetails);
            totalPlacesFound++;
            fetchDetails(index + 1, results, request, placesService, centerLocation, totalPlacesFound, markers, setMarkers, m, pagination);
          }
        });
      } else {
        fetchDetails(index + 1, results, request, placesService, centerLocation, totalPlacesFound, markers, setMarkers, m, pagination);
      }
    } else if (pagination.hasNextPage) {
      pagination.nextPage(); // Fetch the next page of results
    } else if (m.length > 0) {
      setMarkers([...m]); // Update markers with the combined data
      setLoading(false);
    } else {
      setLoading(false);
    }
  }

  function fetchPlacesAndDetails(request: any, placesService: google.maps.places.PlacesService, centerLocation: google.maps.LatLng, totalPlacesFound: number, markers: MarkerInfo[], setMarkers: React.Dispatch<React.SetStateAction<MarkerInfo[]>>) {
    placesService.textSearch(request, (results, status, pagination) => {
      if (status === google.maps.places.PlacesServiceStatus.OK) {
        const m = [...markers]; // Copy the existing markers array
        fetchDetails(0, results, request, placesService, centerLocation, totalPlacesFound, markers, setMarkers, m, pagination);
      } else {
        console.error("Error in nearby search:", status);
      }
    });
  }

  const onSearchedPlaceMarkerClick = () => setShowSearchedPlaceInfoWindow(true);
  const onSearchedPlaceInfoWindowClose = () =>
    setShowSearchedPlaceInfoWindow(false);
  const onFromPlaceMarkerClick = () => setShowFromPlaceInfoWindow(true);
  const onFromPlaceInfoWindowClose = () => setShowFromPlaceInfoWindow(false);

  const reset = () => {
    if (circle) circle.setMap(null);
    setMarkers([]);
    setRadius(500);
    setSearchedPlace(null);
    setDirections([]);
    setFromPlace(null);
    setSearchedPlace(null);
    setFormPlaceText('');
    setShowInfoWindow({});
    setShowFromPlaceInfoWindow(false);
    setShowSearchedPlaceInfoWindow(false);
    setText('');
    if (map) {
      map.setCenter(new google.maps.LatLng(mapCenter));
      map.setZoom(4);
    }
  };
  return isLoaded ? (
    <>
      <SearchBox
        performSearch={performSearch}
        selectedPlace={selectedPlace}
        setSelectedPlace={setSelectedPlace}
        resetRoot={reset}
        radius={radius}
        setRadius={setRadius}
        text={text}
        setText={setText}
        fromPlace={fromPlace}
        setTempFromPlace={setTempFromPlace}
        tempSearchedPlace={tempSearchedPlace}
        setTempSearchedPlace={setTempSearchedPlace}
        formPlaceText={formPlaceText}
        setFormPlaceText={setFormPlaceText}
      />
      {loading && <Box m={3} display={"flex"} justifyContent={"center"} gap={"10px"} alignItems={"center"}>
        <i>Searching for 
          {" "}<b className="text-blue-800">{selectedPlace.title}</b> around 
          {" "}<b className="text-blue-800">{text}</b> within 
          {" "}<b className="text-blue-800">{radius}</b> meters...</i><CircularProgress size={30} /> 
        </Box>}

      {directions !== null && !loading && (
        <Box m={3} display={'flex'} gap={'5px'} flexDirection={'column'}>
          <div className="flex gap-2">
            <p className="flex gap-1 items-center"><Image src={'/start-icon.png'} width={20} height={20} alt="start-icon" /> {sourceName}</p> 
            <EastIcon /> 
            <p className="flex gap-1 items-center"><Image src={'/center-icon.png'} width={20} height={20} alt="start-icon" /> {destinationName}</p> 
          </div>
          <p><AddRoadIcon color="primary" fontSize="small" />  Estimated Distance: {directions?.routes[0]?.legs[0]?.distance?.text}</p>
          <p><AccessTimeIcon color="primary" fontSize="small" /> Estimated Travel Time: {directions?.routes[0]?.legs[0]?.duration?.text}</p>
        </Box>
      )}

      {directions === null && !loading && fromPlace && searchedPlace && (
        <Box m={3} display={'flex'} gap={'5px'} flexDirection={'column'}>
          <div className="flex gap-2">
            <p className="flex gap-1 items-center"><Image src={'/start-icon.png'} width={20} height={20} alt="start-icon" /> {sourceName}</p> 
            <EastIcon /> 
            <p className="flex gap-1 items-center"><Image src={'/center-icon.png'} width={20} height={20} alt="start-icon" /> {destinationName}</p> 
          </div>
          <p><AddRoadIcon color="primary" fontSize="small" />  Estimated Distance: {Number(estimatedDistanceCalculation).toFixed(2)} km </p>
          <p><AccessTimeIcon color="primary" fontSize="small" /> Estimated Travel Time: </p>
        </Box>
      )}
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={mapZoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
      >
        {searchedPlace && (
          <Marker
            position={searchedPlace}
            icon={{
              url: "/center-icon.png",
              scaledSize: new window.google.maps.Size(30, 30),
            }}
            onClick={onSearchedPlaceMarkerClick}
          >
            {showSearchedPlaceInfoWindow && (
              <InfoWindow
                position={searchedPlace}
              >
                <div>
                  <div className="flex justify-between items-center gap-5">
                    <i>Searched/Destination Place: </i> 
                    <IconButton onClick={onSearchedPlaceInfoWindowClose}><CloseIcon fontSize="small" /></IconButton>
                  </div>
                  <b style={{ display: "block", margin: "5px 0" }}>{text}</b>
                </div>
              </InfoWindow>
            )}
          </Marker>
        )}

        {fromPlace && (
          <Marker
            position={fromPlace}
            icon={{
              url: "/start-icon.png",
              scaledSize: new window.google.maps.Size(30, 30),
            }}
            onClick={onFromPlaceMarkerClick}
          >
            {showFromPlaceInfoWindow && (
              <InfoWindow
                position={fromPlace}
              >
                <div>
                  <div className="flex justify-between items-center gap-5">
                    <i>Route Start From here: </i> 
                    <IconButton onClick={onFromPlaceInfoWindowClose}><CloseIcon fontSize="small" /></IconButton>
                  </div>
                  <b style={{ display: "block", margin: "5px 0" }}>{formPlaceText}</b>
                </div>
              </InfoWindow>
            )}
          </Marker>
        )}

        {markers.map((marker) => {
          const markerPosition = {
            lat: marker.geometry.location.lat(),
            lng: marker.geometry.location.lng(),
          };
          return (
            <Marker
              position={markerPosition}
              key={marker.place_id}
              onClick={() => setShowInfoWindow({ [marker.place_id]: true })}
              icon={{
                scaledSize: new window.google.maps.Size(30, 30),
                url: null
              }}
            >
              {showInfoWindow[marker.place_id] && (
                <InfoWindow
                  position={markerPosition}
                >
                  <MarkerInfoWindow findDirection={() => {
                    setDestinationName(marker.name);
                    setDestinationCoordinate(markerPosition);
                    findingRouteAndDistance(fromPlace, markerPosition, setDirections)
                    const d = findDistance(tempFromPlace, markerPosition);
                    setEstimatedDistanceCalculation(d);
                  }} marker={marker} closeWindow={() => setShowInfoWindow({})} />
                </InfoWindow>
              )}
            </Marker>
          );
        })}

        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{ suppressMarkers: true }}
          />
        )}

        {directions === null && fromPlace && destinationCoordinate && <Polyline
          path = {[{ lat: fromPlace.lat, lng: fromPlace.lng },{ lat: destinationCoordinate.lat, lng: destinationCoordinate.lng }]}
          options={{
              geodesic: true,
              strokeColor: '#5f9ae7',
              strokeOpacity: 0.8,
              strokeWeight: 2
          }}
        />}
      </GoogleMap>
      {!loading && searchedPlace && markers.length === 0 && (
        <Box m={3} display={"flex"} justifyContent={"center"} gap={"10px"} alignItems={"center"}>
          <Alert severity="error">Oops, we couldn't find any places that match your search criteria. Please try adjusting your search.</Alert>
        </Box>
      )}
      {!loading && searchedPlace && markers.length > 0 && (
        <Box m={3} display={"flex"} justifyContent={"center"} gap={"10px"} alignItems={"center"}>
          <Alert severity="info"><b>Note:</b> {selectedPlace.title} are fetched based on Google Map location details.</Alert>
        </Box>
      )}
    </>
  ) : (
    <></>
  );
}

export default React.memo(MapComponent);
