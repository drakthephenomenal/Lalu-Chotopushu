# Run again after adding audio: python3 gen_audio_manifest.py
import os, json
files = {}
for top, name in (('media/audio', 'audio'), ('media/4veda', '4veda')):
    for r, _, fs in os.walk(top):
        for f in fs:
            if f.lower().endswith('.mp3'):
                p = os.path.join(r, f)
                files[name + p[len(top):].replace(os.sep, '/')] = os.path.getsize(p)
assert files, 'No audio found under media/'
open('audio-manifest.js', 'w', encoding='utf-8').write('window.RJ_AUDIO = ' + json.dumps(files, ensure_ascii=False, sort_keys=True) + ';\n')
print(len(files), 'audio files,', sum(files.values()) // 1048576, 'MB')
