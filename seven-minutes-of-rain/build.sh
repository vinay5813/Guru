#!/bin/sh
# Rebuild "Seven Minutes of Rain" from scratch: sh build.sh  (LIB = the Lemo-Opuscar library folder)
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"                                                    # OFL fonts → fonts/
"$PY" "$LIB/core/audio/sampler.py" --need "$HERE/music/score.py"            # sample libraries before the long render
node "$HERE/tools/dump_timeline.mjs"                                         # 1. cue sheet → timeline.json
cd "$LIB"
"$PY" "$HERE/music/score.py"                                                 # 2. the piano score → music/score.wav
"$PY" "$HERE/tools/cuecheck.py"                                              # 3. picture hits ↔ score cues
"$PY" "$HERE/mix.py"                                                         # 4. score + projector → out/mix.wav
"$PY" "$HERE/tools/subs.py" && "$PY" core/render/srt.py "$HERE/out/srt.json" "$HERE/subtitles_en.srt"   # 5. the cards → .srt
node core/render/readcheck.mjs "$HERE" --step 0.5                            # 6. every card long enough to read
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"                     # 7. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 24 1               # 8. mux, −14 LUFS
ffmpeg -loglevel error -i "$HERE/out/master.mp4" -c:v libx264 -preset slow -crf 24 -tune grain -c:a copy -movflags +faststart -y "$HERE/seven-minutes-of-rain.mp4"
node core/render/still.mjs "$HERE" 31 --out "$HERE/out/still" --prefix p_ && cp "$HERE/out/still/p_31.jpg" "$HERE/poster.jpg"
