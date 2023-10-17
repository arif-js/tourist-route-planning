import * as React from 'react';
import styled from 'styled-components';
import {
    StandaloneSearchBox,
  } from "@react-google-maps/api";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import { Select, TextField, Button, Box } from '@mui/material';
import { placeTypes } from "../config/placeTypes";

export interface ISearchBoxProps {
    performSearch: Function;
    resetRoot: Function;
    setSelectedPlace: Function;
    selectedPlace: any;
    text: string;
    setText: Function;
    radius: number;
    setRadius: Function;
    fromPlace: google.maps.LatLngLiteral | null;
    setTempFromPlace: Function;
    tempSearchedPlace: google.maps.LatLngLiteral | null;
    setTempSearchedPlace: Function;
    setFormPlaceText: Function;
    formPlaceText: string;
}

// 1- Default styles
const rootStyles = {
    borderColor: '#fff',
    fieldset: { borderColor: "#fff" },
    '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'white',
    },
    '&: hover': {
      borderColor: '#fff',
      fieldset: { borderColor: "#fff" }
    },
};
  
const inputLabelStyles = {
    color: '#fff',
};

const rootInputStyles = {
    '&: hover': {
        borderColor: '#fff',
        fieldset: { borderColor: "#fff" }
    },
    '&:focus-within fieldset, &:focus-visible fieldset': {
        borderColor: '#fff!important',
    },
};

const inputStyles = {
    borderColor: '#fff',
};

const helperTextStyles = {
    color: '#fff',
};

const StyledTextField = styled(TextField)({
    input: {
        color: "white",
    },
    "& .MuiOutlinedInput-root::placeholder": {
        color: "white"
    },
    "& label": {
        color: "white"
    },
    "& label.Mui-focused": {
        color: "white"
    },
});

const StyledSelectField = styled(Select)({
    input: {
        color: "white",
    },
    "& .MuiOutlinedInput-root::placeholder": {
        color: "white"
    },
    "& label": {
        color: "white"
    },
    "& label.Mui-focused": {
        color: "white"
    },
});

export function SearchBox (props: ISearchBoxProps) {
    const { 
        performSearch, 
        resetRoot, 
        setSelectedPlace, 
        selectedPlace, 
        setText, 
        text,
        radius, 
        setRadius,
        setTempFromPlace,
        setTempSearchedPlace,
        setFormPlaceText,
        formPlaceText
    } = props;

    const [searchBox, setSearchBox] = React.useState<google.maps.places.SearchBox | null>(null);
    const [fromPlaceSearchBox, setFromPlaceSearchBox] = React.useState<google.maps.places.SearchBox | null>(null);
        
    const onSearchBoxLoad = (ref: any) => setSearchBox(ref);
    const onFormPlaceSearchBoxLoad = (ref: any) => setFromPlaceSearchBox(ref);

    const onPlacesChanged = () => {
        if (searchBox) {
          let places: any = searchBox.getPlaces();
    
          if (places && places[0] && places?.length > 0) {
            setText(`${places[0].name}, ${places[0].formatted_address}`);
            setTempSearchedPlace({
              lat: places[0]?.geometry?.location.lat(),
              lng: places[0]?.geometry?.location.lng(),
            });
          }
        }
    };

    const onFromPlacesChanged = () => {
        if (fromPlaceSearchBox) {
            let places: any = fromPlaceSearchBox.getPlaces();

            if (places && places[0] && places?.length > 0) {
                setFormPlaceText(`${places[0].name}, ${places[0].formatted_address}`);
                setTempFromPlace({
                    lat: places[0]?.geometry?.location.lat(),
                    lng: places[0]?.geometry?.location.lng(),
                });
            }
        }
    };

    const reset = () => {
        resetRoot();

        setText("");
        setRadius(500);
        setTempSearchedPlace(null);
    }

    return (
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
                onLoad={onFormPlaceSearchBoxLoad}
                onPlacesChanged={onFromPlacesChanged}
            >
                <StyledTextField
                    size="small"
                    id="outlined-basic"
                    label="From"
                    variant="outlined"
                    type="text"
                    placeholder="From"
                    value={formPlaceText}
                    onChange={(e) => setFormPlaceText(e.target.value)}
                    sx={{ ...rootStyles }}
                    InputLabelProps={{
                    sx: {
                        ...inputLabelStyles,
                    },
                    }}
                    InputProps={{
                    sx: {
                        ...rootInputStyles,
                    },
                    }}
                    inputProps={{
                    sx: {
                        ...inputStyles,
                    },
                    }}
                    FormHelperTextProps={{
                    sx: {
                        ...helperTextStyles,
                    },
                    }}
                />
            </StandaloneSearchBox>
            <StandaloneSearchBox
                onLoad={onSearchBoxLoad}
                onPlacesChanged={onPlacesChanged}
            >
            <StyledTextField
                size="small"
                id="outlined-basic"
                label="Search Place"
                variant="outlined"
                type="text"
                placeholder="Type Here to search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                sx={{ ...rootStyles }}
                InputLabelProps={{
                sx: {
                    ...inputLabelStyles,
                },
                }}
                InputProps={{
                sx: {
                    ...rootInputStyles,
                },
                }}
                inputProps={{
                sx: {
                    ...inputStyles,
                },
                }}
                FormHelperTextProps={{
                sx: {
                    ...helperTextStyles,
                },
                }}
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
                size="small"
                labelId="type-select-label"
                id="type-select"
                value={selectedPlace.title}
                label="Type"
                onChange={(e) => {
                const foundPlace = placeTypes.find(p => p.title === e.target.value);
                setSelectedPlace(foundPlace);
                }}
                sx={{
                color: "white",
                '.MuiOutlinedInput-notchedOutline': {
                    borderColor: 'white',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'white',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'white',
                },
                '.MuiSvgIcon-root ': {
                    fill: "white !important",
                }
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
                size="small"
                labelId="radius-select-label"
                id="radius-select"
                value={radius.toString()}
                label="Radius"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRadius(parseInt(e.target.value))}
                sx={{
                color: "white",
                '.MuiOutlinedInput-notchedOutline': {
                    borderColor: 'white',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'white',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'white',
                },
                '.MuiSvgIcon-root ': {
                    fill: "white !important",
                }
                }}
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
                onClick={() => performSearch()}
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
    );
}
