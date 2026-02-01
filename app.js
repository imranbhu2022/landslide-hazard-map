let map;

function initMap() {

  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 34.4763, lng: 74.6616 },
    zoom: 8,
    mapTypeId: "roadmap"
  });

  const alertBox = document.getElementById("alertBox");

  // Load GeoJSON hazard points
  map.data.loadGeoJson("Landslide_Points.geojson", null, function (features) {
    alertBox.innerText = features.length + " landslide locations loaded";
  });

  // Style points based on RiskLevel attribute
  map.data.setStyle(function (feature) {
    const risk = feature.getProperty("RiskLevel");

    let color = "green";
    if (risk === "Critical") color = "red";
    else if (risk === "Warning") color = "orange";

    return {
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 7,
        fillColor: color,
        fillOpacity: 0.9,
        strokeWeight: 1,
        strokeColor: "#000"
      }
    };
  });

  // Info window on click
  const infoWindow = new google.maps.InfoWindow();

  map.data.addListener("click", function (event) {
    const risk = event.feature.getProperty("RiskLevel");

    infoWindow.setContent(
      `<strong>Landslide Risk:</strong> ${risk}`
    );
    infoWindow.setPosition(event.latLng);
    infoWindow.open(map);
  });
}
