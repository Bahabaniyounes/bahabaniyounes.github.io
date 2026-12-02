"""
Accuracy assessment for a classified map from validation points:
confusion matrix, overall accuracy, Cohen's kappa, user's/producer's accuracy,
F1, and Pontius quantity/allocation disagreement.
GeoAI Lab · Baha Aldeen Bani Younes · MIT License

Usage:
    pip install numpy pandas scikit-learn
    python accuracy_assessment.py validation.csv

validation.csv needs two columns: reference (ground truth) and predicted (map class),
e.g. exported from ArcGIS Pro "Extract Values to Points" or QGIS "Sample raster values".
"""
import sys

import numpy as np
import pandas as pd
from sklearn.metrics import cohen_kappa_score, confusion_matrix


def assess(csv_path, ref_col="reference", pred_col="predicted"):
    df = pd.read_csv(csv_path).dropna(subset=[ref_col, pred_col])
    labels = sorted(set(df[ref_col]) | set(df[pred_col]))
    cm = confusion_matrix(df[ref_col], df[pred_col], labels=labels)  # rows = reference, cols = predicted
    n = cm.sum()
    oa = np.trace(cm) / n
    kappa = cohen_kappa_score(df[ref_col], df[pred_col], labels=labels)

    col = cm.sum(axis=0)   # predicted totals
    row = cm.sum(axis=1)   # reference totals
    diag = np.diag(cm)
    ua = np.divide(diag, col, out=np.zeros_like(diag, dtype=float), where=col > 0)   # user's accuracy (precision)
    pa = np.divide(diag, row, out=np.zeros_like(diag, dtype=float), where=row > 0)   # producer's accuracy (recall)
    f1 = np.divide(2 * ua * pa, ua + pa, out=np.zeros_like(ua), where=(ua + pa) > 0)

    # Pontius & Millones (2011): total disagreement = quantity + allocation
    p = cm / n
    quantity = 0.5 * np.abs(p.sum(axis=0) - p.sum(axis=1)).sum()
    allocation = (1 - oa) - quantity

    print(pd.DataFrame(cm, index=[f"ref:{l}" for l in labels], columns=[f"map:{l}" for l in labels]))
    print(f"\nN = {n}   OA = {oa:.3f}   Kappa = {kappa:.3f}")
    print(f"Quantity disagreement = {quantity:.3f}   Allocation disagreement = {allocation:.3f}\n")
    print(pd.DataFrame({"UA": ua, "PA": pa, "F1": f1}, index=labels).round(3))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Usage: python accuracy_assessment.py validation.csv")
    assess(sys.argv[1])
