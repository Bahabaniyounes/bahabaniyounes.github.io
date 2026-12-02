/**
 * Sentinel-2 cloud-masked median composite + NDVI — Google Earth Engine (Code Editor)
 * GeoAI Lab · Baha Aldeen Bani Younes · MIT License
 *
 * How to use: paste into https://code.earthengine.google.com, draw a geometry
 * named "aoi" (or edit the rectangle below), set the dates, then Run.
 */
var aoi = typeof aoi !== 'undefined' ? aoi : ee.Geometry.Rectangle([35.85, 31.90, 36.05, 32.05]); // East Amman (example)
var START = '2024-03-01';
var END   = '2024-05-31';
var MAX_CLOUD = 40; // scene-level filter (%)

// Mask clouds, cirrus, shadows and snow with the Scene Classification Layer (SCL)
function maskS2(img) {
  var scl = img.select('SCL');
  var clear = scl.neq(3)   // cloud shadow
    .and(scl.neq(8))       // cloud medium probability
    .and(scl.neq(9))       // cloud high probability
    .and(scl.neq(10))      // thin cirrus
    .and(scl.neq(11));     // snow / ice
  return img.updateMask(clear)
            .select(['B2', 'B3', 'B4', 'B8', 'B11', 'B12'])
            .divide(10000)                       // surface reflectance scale
            .copyProperties(img, ['system:time_start']);
}

var col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(aoi)
  .filterDate(START, END)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', MAX_CLOUD))
  .map(maskS2);

print('Scenes used:', col.size());

var composite = col.median().clip(aoi);
var ndvi = composite.normalizedDifference(['B8', 'B4']).rename('NDVI');

Map.centerObject(aoi, 12);
Map.addLayer(composite, {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3}, 'True colour');
Map.addLayer(ndvi, {min: -0.2, max: 0.8, palette: ['8c5a3c', 'c9a24a', 'e4d97a', '9cc46a', '3e8e5a', '1f5e4a']}, 'NDVI');

// Export NDVI to Google Drive as GeoTIFF (10 m)
Export.image.toDrive({
  image: ndvi,
  description: 'NDVI_S2_' + START + '_' + END,
  region: aoi,
  scale: 10,
  crs: 'EPSG:32636',     // UTM 36N (Jordan / western KSA) — change for your area
  maxPixels: 1e10
});
