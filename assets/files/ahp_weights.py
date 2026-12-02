"""
AHP (Analytic Hierarchy Process) weights and consistency ratio with NumPy.
GeoAI Lab · Baha Aldeen Bani Younes · MIT License

Usage:
    pip install numpy
    python ahp_weights.py

Edit CRITERIA and the upper triangle of the pairwise matrix (Saaty 1–9 scale).
The lower triangle is filled automatically with reciprocals.
"""
import numpy as np

# Saaty (1980) random consistency index, n = 1..10
RI = {1: 0.0, 2: 0.0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49}

CRITERIA = ["Solar radiation", "Slope", "Distance to grid", "Distance to roads", "Distance to urban"]
UPPER = [  # row i compared with column j (j > i): how much more important is i than j?
    [1, 3, 5, 5, 7],
    [0, 1, 3, 3, 5],
    [0, 0, 1, 2, 3],
    [0, 0, 0, 1, 2],
    [0, 0, 0, 0, 1],
]


def pairwise(upper):
    a = np.array(upper, dtype=float)
    n = a.shape[0]
    for i in range(n):
        a[i, i] = 1.0
        for j in range(i):
            a[i, j] = 1.0 / a[j, i]
    return a


def ahp(a):
    n = a.shape[0]
    vals, vecs = np.linalg.eig(a)
    k = int(np.argmax(vals.real))
    w = np.abs(vecs[:, k].real)
    w = w / w.sum()
    lam = vals[k].real
    ci = (lam - n) / (n - 1) if n > 2 else 0.0
    cr = ci / RI[n] if n > 2 else 0.0
    return w, lam, ci, cr


if __name__ == "__main__":
    A = pairwise(UPPER)
    w, lam, ci, cr = ahp(A)
    for name, wi in sorted(zip(CRITERIA, w), key=lambda x: -x[1]):
        print(f"{name:<22}{wi:7.3f}")
    print(f"\nlambda_max = {lam:.3f}   CI = {ci:.3f}   CR = {cr:.3f}")
    print("Consistent (CR < 0.10)" if cr < 0.10 else "NOT consistent — revise the most extreme judgements")
