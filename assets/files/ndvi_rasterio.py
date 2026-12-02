"""
Compute NDVI from Sentinel-2 red (B04) and NIR (B08) GeoTIFFs with rasterio + NumPy.
GeoAI Lab · Baha Aldeen Bani Younes · MIT License

Usage:
    pip install rasterio numpy
    python ndvi_rasterio.py B04.tif B08.tif ndvi.tif

Both inputs must share the same grid (CRS, resolution, extent), e.g. bands
from the same Sentinel-2 L2A tile at 10 m.
"""
import sys

import numpy as np
import rasterio


def ndvi(red_path: str, nir_path: str, out_path: str, scale: float = 10000.0) -> None:
    with rasterio.open(red_path) as red_src, rasterio.open(nir_path) as nir_src:
        if (red_src.crs, red_src.transform, red_src.shape) != (nir_src.crs, nir_src.transform, nir_src.shape):
            raise ValueError("Red and NIR rasters are not on the same grid; resample one of them first.")
        red = red_src.read(1, masked=True).astype("float32") / scale
        nir = nir_src.read(1, masked=True).astype("float32") / scale
        profile = red_src.profile

    denom = nir + red
    with np.errstate(divide="ignore", invalid="ignore"):
        out = np.ma.where(denom == 0, np.ma.masked, (nir - red) / denom)
    out = np.ma.clip(out, -1, 1)

    nodata = -9999.0
    profile.update(dtype="float32", count=1, nodata=nodata, compress="deflate")
    with rasterio.open(out_path, "w", **profile) as dst:
        dst.write(out.filled(nodata).astype("float32"), 1)

    valid = out.compressed()
    print(f"NDVI written to {out_path}")
    if valid.size:
        print(f"min={valid.min():.3f}  mean={valid.mean():.3f}  max={valid.max():.3f}")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("Usage: python ndvi_rasterio.py RED.tif NIR.tif OUT.tif")
    ndvi(*sys.argv[1:4])
