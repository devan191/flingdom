#!/bin/sh
# Plays 15 complete runs, five at a time: sh tools/campaigns.sh [aim error] [first seed]
ENTRY=campaign npx vite build --config tools/vite.tools.ts --logLevel error || exit 1
for s in 1 2 3 4 5; do timeout 110 node tools/.out/campaign/campaign.js $((s + ${2:-0})) 3 ${1:-2.5} > tools/.out/run$s.txt 2>&1 & done
wait
cat tools/.out/run?.txt
grep -h '^seed' tools/.out/run?.txt | awk '{print $3, $6}' | sort | uniq -c
