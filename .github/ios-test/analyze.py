# Videodaki banner bölgesinde kare farklarını ölçer; titreme imzası: tek karelik ani sıçrama.
import sys, json, cv2, numpy as np
video, label = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(video)
frames = []
while True:
    ok, img = cap.read()
    if not ok: break
    h, w = img.shape[:2]
    crop = img[int(h * .35):int(h * .85), :]
    small = cv2.resize(cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY), (180, int(180 * crop.shape[0] / w)))
    frames.append(small.astype(np.int16))
fps = cap.get(cv2.CAP_PROP_FPS)
f = np.stack(frames)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
skip = np.abs(f[2:] - f[:-2]).mean(axis=(1, 2))
spikes = int(((d[:-1] > 4) & (d[1:] > 4) & (skip < np.minimum(d[:-1], d[1:]) * 0.35)).sum())
print(json.dumps({'label': label, 'frames': int(len(f)), 'fps': round(float(fps), 1), 'mean_diff': round(float(d.mean()), 3),
                  'max_diff': round(float(d.max()), 3), 'moving_frames_pct': round(float((d > 0.5).mean() * 100), 1), 'flicker_spikes': spikes}))
