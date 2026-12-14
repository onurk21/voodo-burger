# Videodaki banner bölgesinde kare farklarını ölçer; titreme imzası: tek karelik ani sıçrama.
import sys, subprocess, json, numpy as np
video, label = sys.argv[1], sys.argv[2]
probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', video]))
W, H = probe['streams'][0]['width'], probe['streams'][0]['height']
w, h = 180, int(180 * H * 0.5 / W)
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'fps=60,crop=iw:ih*0.5:0:ih*0.35,scale={w}:{h},format=gray', '-f', 'rawvideo', '-'])
f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
skip = np.abs(f[2:] - f[:-2]).mean(axis=(1, 2))
spikes = int(((d[:-1] > 4) & (d[1:] > 4) & (skip < np.minimum(d[:-1], d[1:]) * 0.35)).sum())
out = {'label': label, 'frames': int(len(f)), 'mean_diff': round(float(d.mean()), 3), 'max_diff': round(float(d.max()), 3),
       'moving_frames_pct': round(float((d > 0.5).mean() * 100), 1), 'flicker_spikes': spikes}
print(json.dumps(out))
