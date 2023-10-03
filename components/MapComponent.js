import React, { useState } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  InfoWindow,
  Marker,
  StandaloneSearchBox,
} from "@react-google-maps/api";
import { Alert, Box, Button, CircularProgress, IconButton, TextField } from "@mui/material";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import MarkerInfoWindow from "./MarkerInfoWindow";
import { placeTypes } from "../config/placeTypes";
import styled from "styled-components";
import CloseIcon from '@mui/icons-material/Close';

const containerStyle = {
  width: "100%",
  height: "450px",
};

const mapCenter = {
  lat: 39.3999,
  lng: 8.2245,
};
const mapZoom = 4;


const StyledTextField = styled(TextField, {
  shouldForwardProp: (props) => props !== "customColor"
})((p) => ({
  input: {
    color: p.customColor,
  },
  "& .MuiOutlinedInput-root::placeholder": {
    color: p.customColor
  },
  "& .MuiOutlinedInput-root": {
    borderColor: p.customColor,
    fieldset: { borderColor: p.customColor, color: p.customColor }, 
    minWidth: "250px", 
    "&.Mui-focused fieldset": {
      borderColor: p.customColor
    },
    "& fieldset": {
      borderColor: p.customColor,
    },
    "&:hover fieldset": {
      borderColor: p.customColor,
    },
    "&.Mui-focused fieldset": {
      borderColor: p.customColor,
    },
  },
  "& label": {
    color: p.customColor
  },
  "& label.Mui-focused": {
    color: p.customColor
  },
}));

const StyledSelectField = styled(Select, {
  shouldForwardProp: (props) => props !== "customColor"
})((p) => ({
  "& .MuiSelect-outlined": {
    borderColor: p.customColor,
    color: p.customColor,
    fieldset: { borderColor: p.customColor, color: p.customColor, }, 
    minWidth: "250px", 
  },
  '.MuiOutlinedInput-notchedOutline': {
    borderColor: p.customColor,
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: p.customColor,
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: p.customColor,
  },
  "& .MuiSvgIcon-root": {
    color: p.customColor
  },
  "& label": {
    color: p.customColor
  },
  "& label.Mui-focused": {
    color: p.customColor
  },
}));

function MapComponent(props) {
  const [map, setMap] = React.useState(null);
  const [markers, setMarkers] = React.useState([]);

  const [showInfoWindow, setShowInfoWindow] = useState({});
  const [showSearchedPlaceInfoWindow, setShowSearchedPlaceInfoWindow] =
    useState(false);

  const [radius, setRadius] = React.useState(500);
  const [selectedPlace, setSelectedPlace] = React.useState({
    title: 'Museums',
    type: 'museum',
    searchKey: 'museum',
    suitability: 'both',
  });
  const [circle, setCircle] = React.useState(null);
  const [tempSearchedPlace, setTempSearchedPlace] = React.useState(null);
  const [searchedPlace, setSearchedPlace] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const [searchBox, setSearchBox] = React.useState(null);
  const [text, setText] = React.useState("");
  const onSearchBoxLoad = (ref) => setSearchBox(ref);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY,
    libraries: ["places", "geometry"],
  });

  const onLoad = React.useCallback(function callback(map) {
    map.setCenter(new google.maps.LatLng(mapCenter));
    setMap(map);
  }, []);

  const onUnmount = React.useCallback(function callback(map) {
    setMap(null);
  }, []);

  const onPlacesChanged = () => {
    let places = searchBox.getPlaces();
    setText(`${places[0].name}, ${places[0].formatted_address}`);
    setTempSearchedPlace({
      lat: places[0].geometry.location.lat(),
      lng: places[0].geometry.location.lng(),
    });
  };

  function performSearch() {
    setLoading(true);
    setMarkers([]);
    setShowInfoWindow({});
    if (circle) circle.setMap(null);

    setSearchedPlace({ ...tempSearchedPlace });
    const location = tempSearchedPlace;

    const placesService = new google.maps.places.PlacesService(map);
    const centerLocation = new google.maps.LatLng(location.lat, location.lng);
    const request = {
      location: centerLocation,
      radius: radius,
      query: selectedPlace.searchKey,
      type: selectedPlace.type, 
      fields: ['place_id', 'name']
    };

    const totalPlacesFound = 0;
    const initialMarkers = [];
    fetchPlacesAndDetails(request, placesService, centerLocation, totalPlacesFound, initialMarkers, setMarkers);

    const newCircle = new google.maps.Circle({
      strokeColor: "blue",
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: "blue",
      fillOpacity: 0.2,
      map: map,
      center: { lat: location.lat, lng: location.lng },
      radius: radius, 
    });
    setCircle(newCircle);

    const circleBounds = newCircle.getBounds();

    // Fit the map to the bounds of the circle
    map.fitBounds(circleBounds);
  }

  function fetchPlacesAndDetails(request, placesService, centerLocation, totalPlacesFound, markers, setMarkers) {
    placesService.textSearch(request, (results, status, pagination) => {
      if (status === google.maps.places.PlacesServiceStatus.OK) {
        const m = [...markers]; // Copy the existing markers array
        
        async function fetchDetails(index) {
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
                  fetchDetails(index + 1);
                }
              });
            } else {
              fetchDetails(index + 1);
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

        fetchDetails(0); 
      } else {
        console.error("Error in nearby search:", status);
      }
    });
  }

  const onSearchedPlaceMarkerClick = () => setShowSearchedPlaceInfoWindow(true);
  const onSearchedPlaceInfoWindowClose = () =>
    setShowSearchedPlaceInfoWindow(false);

  const reset = () => {
    if (circle) circle.setMap(null);
    setMarkers([]);
    setShowInfoWindow([]);
    setText("");
    setRadius(500);
    setSearchedPlace(null);
    setTempSearchedPlace(null);
    map.setCenter(new google.maps.LatLng(mapCenter));
    map.setZoom(4);
  };

  return isLoaded ? (
    <>
      <Box
        display={"flex"}
        justifyContent={"center"}
        flexWrap={"wrap"}
        gap={"15px"}
        mb={"20px"}
        padding={"20px"}
        className="bg-blue-800 text-white rounded-md items-center"
      >
        <StandaloneSearchBox
          onLoad={onSearchBoxLoad}
          onPlacesChanged={onPlacesChanged}
        >
          <StyledTextField
            customColor="white"
            size="small"
            id="outlined-basic"
            label="Search Place"
            variant="outlined"
            type="text"
            placeholder="Type Here to search"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </StandaloneSearchBox>
        <FormControl sx={{ minWidth: "200px" }}>
          <InputLabel id="type-select-label" sx={{
              color: "#fff",
              "&.Mui-focused": {
                color: "#fff"
              }
          }}>Type</InputLabel>
          <StyledSelectField
            customColor="white"
            size="small"
            labelId="type-select-label"
            id="type-select"
            value={selectedPlace.title}
            label="Type"
            onChange={(e) => {
              const foundPlace = placeTypes.find(p => p.title === e.target.value);
              setSelectedPlace(foundPlace);
            }}
          >
            {placeTypes.map((type) => {
              return (
                <MenuItem key={type.title} value={type.title}>
                  {type.title}
                </MenuItem>
              );
            })}
          </StyledSelectField>
        </FormControl>
        <FormControl sx={{ minWidth: "200px" }}>
          <InputLabel id="radius-select-label" sx={{
              color: "#fff",
              "&.Mui-focused": {
                color: "#fff"
              }
          }}>Type</InputLabel>          
          <StyledSelectField
            customColor="white"
            size="small"
            labelId="radius-select-label"
            id="radius-select"
            value={radius.toString()}
            label="Radius"
            onChange={(e) => setRadius(parseInt(e.target.value))}
          >
            {[500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 6500, 7000].map((mile) => {
              return (
                <MenuItem key={mile} value={mile}>
                  {mile} meters
                </MenuItem>
              );
            })}
          </StyledSelectField>
        </FormControl>
        <Button
          size="small"
          onClick={performSearch}
          disabled={text.length === 0}
          variant="contained"
          sx={{
            color: "#fff",
            height: "30px",
            fontSize: "12px",
            "& disabled": {
              color: "#fff"
            }
          }}
        >
          Search
        </Button>

        <Button size="small" onClick={reset} sx={{ color: "white", fontSize: "12px" }}>
          Reset
        </Button>
      </Box>

      {loading && <Box m={3} display={"flex"} justifyContent={"center"} gap={"10px"} alignItems={"center"}>
        <i>Searching for 
          {" "}<b className="text-blue-800">{selectedPlace.title}</b> around 
          {" "}<b className="text-blue-800">{text}</b> within 
          {" "}<b className="text-blue-800">{radius}</b> meters...</i><CircularProgress size={30} /> 
        </Box>}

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
                    <i>Your Searched Place: </i> {" "}
                    <b sx={{ display: "block", margin: "5px 0" }}>{text}</b>
                    <IconButton onClick={onSearchedPlaceInfoWindowClose}><CloseIcon /></IconButton>
                </div>
              </InfoWindow>
            )}
          </Marker>
        )}

        {markers.map((marker) => {
          return (
            <Marker
              position={{
                lat: marker.geometry.location.lat(),
                lng: marker.geometry.location.lng(),
              }}
              key={marker.place_id}
              onClick={() => setShowInfoWindow({ [marker.place_id]: true })}
              icon={{
                scaledSize: new window.google.maps.Size(30, 30),
              }}
            >
              {showInfoWindow[marker.place_id] && (
                <InfoWindow
                  position={{
                    lat: marker.geometry.location.lat(),
                    lng: marker.geometry.location.lng(),
                  }}
                >
                  <MarkerInfoWindow marker={marker} closeWindow={() => setShowInfoWindow({})} />
                </InfoWindow>
              )}
            </Marker>
          );
        })}
      </GoogleMap>
    </>
  ) : (
    <></>
  );
}

export default React.memo(MapComponent);
