#!/bin/sh
# Builds the creature book from feedback/book into feedback/book-build/book/site. Run from anywhere.
cd "$(dirname "$0")" && rsync -a --exclude README.md --exclude '*.patch' ../book/ book/ && cd book && sed "s/outDir: '[^']*'/outDir: 'site'/" ../../book/vite.config.mjs > vite.config.mjs && ../game/node_modules/.bin/vite build
