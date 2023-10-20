export function findingRouteAndDistance(source, destination, setDirections) {
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: new window.google.maps.LatLng(source.lat, source.lng),
        destination: new window.google.maps.LatLng(destination.lat, destination.lng),
        travelMode: google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: false,
        waypoints: [],
      },
      (result, status) => {
        if (status === 'ZERO_RESULTS') {
          setDirections(null);
        } else {
          setDirections(result);
        }
      }
    );
}

export function drawCircle(map, radius, center, setCircle, tempFromPlace) {
    const newCircle = new google.maps.Circle({
        strokeColor: "blue",
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: "blue",
        fillOpacity: 0.2,
        map: map,
        center: { lat: center.lat, lng: center.lng },
        radius: radius,
    });
    setCircle(newCircle);

    var bounds = new google.maps.LatLngBounds();
    bounds.extend(newCircle.getBounds().getNorthEast());
    bounds.extend(newCircle.getBounds().getSouthWest());
  
    // Add the specific coordinate to the bounds
    var specificCoordinate = new google.maps.LatLng(tempFromPlace.lat, tempFromPlace.lng); // Replace with your specific coordinate
    bounds.extend(specificCoordinate);
  
    // Fit the map to the combined bounds
    map.fitBounds(bounds);
}

export function findDistance(origin, destination) {
    var R = 6371.0710; // Radius of the Earth in miles
    var rlat1 = origin.lat * (Math.PI/180); // Convert degrees to radians
    var rlat2 = destination.lat * (Math.PI/180); // Convert degrees to radians
    var difflat = rlat2-rlat1; // Radian difference (latitudes)
    var difflon = (destination.lng-origin.lng) * (Math.PI/180); // Radian difference (longitudes)
 
    var d = 2 * R * Math.asin(Math.sqrt(Math.sin(difflat/2)*Math.sin(difflat/2)+Math.cos(rlat1)*Math.cos(rlat2)*Math.sin(difflon/2)*Math.sin(difflon/2)));
    return d;
}