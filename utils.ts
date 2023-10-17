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
        setDirections(result);
      }
    );
}

export function drawCircle(map, radius, center, setCircle) {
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

    const circleBounds = newCircle.getBounds();

    map.fitBounds(circleBounds);
}