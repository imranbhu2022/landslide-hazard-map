let map;

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 34.4763, lng: 74.6616 },
    zoom: 8
  });

  const alertBox = document.getElementById("alertBox");
  const hazardDistance = 500; // meters

  // Load landslide points from GeoJSON
  map.data.loadGeoJson("./Landslide_Points.geojson", null, function(features) {
    console.log(features.length + " landslide points loaded");
  });

  // Style all points red
  map.data.setStyle({
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 6,
      fillColor: "red",
      fillOpacity: 0.8,
      strokeWeight: 1,
      strokeColor: "#000"
    }
  });

  // Click to show info
  const infoWindow = new google.maps.InfoWindow();
  map.data.addListener("click", function(event) {
    infoWindow.setContent("Landslide Location");
    infoWindow.setPosition(event.latLng);
    infoWindow.open(map);
  });

  // Track user location and show alert if near any landslide
  if (navigator.geolocation) {
    navigator.geolocation.watchPosition(position => {
      const userLatLng = new google.maps.LatLng(position.coords.latitude, position.coords.longitude);

      // Center map on user
      map.setCenter(userLatLng);

      let nearHazard = false;

      // Check distance to each landslide point
      map.data.forEach(feature => {
        const geometry = feature.getGeometry();
        geometry.forEachLatLng(latlng => {
          const distance = google.maps.geometry.spherical.computeDistanceBetween(userLatLng, latlng);
          if (distance <= hazardDistance) {
            nearHazard = true;
          }
        });
      });

      // Show or hide alert
      alertBox.style.display = nearHazard ? "block" : "none";

    }, error => {
      console.error("Geolocation error:", error);
    }, { enableHighAccuracy: true });
  } else {
    alert("Geolocation is not supported by your browser.");
  }
}
