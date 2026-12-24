# capture queue: tools/q.sh id id id ...  each shot 74 frames, skips finished ones
for id in "$@"; do [ -f cap/$id/log.json ] && continue; read q pre <<< $(python3 -c "
import json
for a in json.load(open('shots.json')):
    if a[0]=='$id':print(a[1],a[2])"); node tools/cap.mjs cap/$id ${id:0:2} "$q&seed=3&dpr=.7" $pre $([ "${id:2}" = b ] && echo 2.03 || echo 2.5) 1920 1080; done
