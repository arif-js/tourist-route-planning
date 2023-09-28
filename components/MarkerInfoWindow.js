import { Typography } from "@mui/material";
import Image from "next/image";
import React from "react";
import styled from "styled-components";
import { placeTypes } from "../config/placeTypes";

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
  line-height: 23px;
`;

const Rating = styled(Typography)`
  color: orange;
`;

const MarkerInfoWindow = ({ marker }) => {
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
      {lcUrl && <InfoWindowImage src={lcUrl} width={300} height={200} />}
      <Title variant="h6">{marker.name}</Title>
      <Rating variant="body1">
        Rating: {marker.rating || "Not Found"}{" "}
        {marker.user_ratings_total ? `(${marker.user_ratings_total})` : ""}
      </Rating>
      <Typography variant="body1">
        Address: {marker.formatted_address}
      </Typography>
      <Typography variant="body1">
        Suitability:{" "}
        {suitability === "both"
          ? "ADULTS and CHILDREN"
          : suitability.toUpperCase()}
      </Typography>
    </InfoWindowContainer>
  );
};

export default MarkerInfoWindow;
