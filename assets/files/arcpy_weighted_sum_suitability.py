"""
Multi-criteria suitability with ArcPy Spatial Analyst: reclassify criteria to a
common 1–10 scale, combine them with AHP weights (Weighted Sum), then apply an
exclusion mask.
GeoAI Lab · Baha Aldeen Bani Younes · MIT License

Requires ArcGIS Pro with the Spatial Analyst extension. Run from the ArcGIS Pro
Python window or a notebook, after editing the paths, breaks and weights below.
Weights can come from the AHP calculator on the site (they must sum to 1).
"""
import arcpy
from arcpy.sa import Raster, Reclassify, RemapRange, WeightedSum, WSTable, Con, IsNull

arcpy.CheckOutExtension("Spatial")
arcpy.env.workspace = r"C:\GIS\SiteSelection\SiteSelection.gdb"   # edit
arcpy.env.overwriteOutput = True
arcpy.env.snapRaster = "solar_radiation"
arcpy.env.cellSize = "solar_radiation"
arcpy.env.extent = "solar_radiation"

# 1) Reclassify each criterion to 1 (worst) … 10 (best).  Edit the breaks!
criteria = {
    # name: (input raster, RemapRange [[from, to, new], ...])
    "rad":   ("solar_radiation", RemapRange([[0, 1800, 1], [1800, 2000, 4], [2000, 2200, 7], [2200, 9999, 10]])),
    "slope": ("slope_deg",       RemapRange([[0, 3, 10], [3, 5, 7], [5, 10, 4], [10, 90, 1]])),
    "grid":  ("dist_grid_m",     RemapRange([[0, 2000, 10], [2000, 5000, 7], [5000, 10000, 4], [10000, 1e9, 1]])),
    "roads": ("dist_roads_m",    RemapRange([[0, 1000, 10], [1000, 3000, 7], [3000, 6000, 4], [6000, 1e9, 1]])),
    "urban": ("dist_urban_m",    RemapRange([[0, 1000, 1], [1000, 3000, 5], [3000, 1e9, 10]])),
}
reclassed = {}
for key, (src, remap) in criteria.items():
    out = Reclassify(src, "VALUE", remap, "NODATA")
    out.save(f"rc_{key}")
    reclassed[key] = f"rc_{key}"
    print("reclassified", src)

# 2) AHP weights (example values — replace with your own; sum = 1)
weights = {"rad": 0.504, "slope": 0.246, "grid": 0.119, "roads": 0.082, "urban": 0.049}
assert abs(sum(weights.values()) - 1) < 1e-6, "weights must sum to 1"

table = WSTable([[reclassed[k], "VALUE", w] for k, w in weights.items()])
suitability = WeightedSum(table)

# 3) Exclusions: 1 = allowed, 0 or NoData = excluded (protected areas, water, built-up…)
EXCLUSION = "exclusion_mask"   # set to None if you have no mask
if EXCLUSION:
    suitability = Con((~IsNull(Raster(EXCLUSION))) & (Raster(EXCLUSION) == 1), suitability)

suitability.save("suitability_final")
print("Done → suitability_final")
arcpy.CheckInExtension("Spatial")
