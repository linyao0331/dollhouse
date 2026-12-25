#!/bin/sh
# 平行跑多張截圖：run.sh '[["名稱","js"]]' '[[...]]'
for s in "$@"; do node "$(dirname "$0")/shot.cjs" ${VIEW:-desk} "$s" 2>&1 | grep -v "GPU\|ERR_FAILED" & done; wait
