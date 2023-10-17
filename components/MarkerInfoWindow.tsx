import { Box, IconButton, Typography } from "@mui/material";
import Image from "next/image";
import React from "react";
import styled from "styled-components";
import { placeTypes } from "../config/placeTypes";
import CloseIcon from '@mui/icons-material/Close';
import DirectionsIcon from '@mui/icons-material/Directions';

const InfoWindowContainer = styled.div`
  padding: 8px;
  width: 400px;
`;

const InfoWindowImage = styled(Image)`
  width: 100%;
  height: 200px;
  object-fit: cover;
`;

const Title = styled(Typography)`
  font-weight: bold;
  margin: 5px 0;
  line-height: 21px;
  color: #0C356A;
  font-size: 18px;
  display: flex;
  gap: 10px;
  align-items: center;
`;

const Rating = styled(Typography)`
  color: #279EFF
`;

const MarkerInfoWindow = ({ marker, closeWindow, findDirection }) => {
  let lcUrl = undefined;

  if (marker.photos) {
    if (marker.photos?.getUrl) {
      lcUrl = marker.photos.getUrl();
    } else if (marker.photos[0]?.raw_reference?.fife_url) {
      lcUrl = marker.photos[0]?.raw_reference?.fife_url;
    }
  }

  function findSuitability(typesArray) {
    for (const placeType of placeTypes) {
      if (typesArray.includes(placeType.type)) {
        return placeType.suitability;
      }
    }
    return "Not Found";
  }
  const suitability = findSuitability(marker.types);

  return (
    <InfoWindowContainer>
      {lcUrl && <InfoWindowImage alt="place-image" src={lcUrl} width={300} height={200} />}
      <Box display={"flex"} justifyContent={"space-between"}>
        <Title variant="h6">
          {marker.name}
          <IconButton color="primary" onClick={findDirection}><DirectionsIcon /></IconButton>
        </Title>
        <IconButton onClick={closeWindow}><CloseIcon /></IconButton>
      </Box>
      <Rating variant="body1">
        <b>Rating</b>: {marker.rating || "Not Found"}{" "}
        {marker.user_ratings_total ? `(${marker.user_ratings_total})` : ""}
      </Rating>
      <Typography variant="body1">
        <b>Address</b>: {marker.formatted_address}
      </Typography>
      <Typography variant="body1">
        <b>Suitability</b>:{" "}
        {suitability === "both"
          ? "ADULTS and CHILDREN"
          : suitability.toUpperCase()}
      </Typography>
    </InfoWindowContainer>
  );
};

export default MarkerInfoWindow;
