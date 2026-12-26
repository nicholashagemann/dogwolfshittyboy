#!/bin/sh
# Puts these cards into the creature book: the page's code in feedback/book, the drawings and moves in feedback/book-build. Run once, from anywhere; then feedback/book-build/build.sh.
set -e
cd "$(dirname "$0")/../../.."
card=feedback/cards/third-look new=prototype5/look/r14 build=feedback/book-build
[ ! -e $build/t5 ] || { echo "t5 is there already: this has been run before"; exit 1; }
patch --dry-run -s -p1 < $card/book.patch
cp -R $build/t4 $build/t5
cp $card/motions.ts $build/t5/game/src/ui/motions.ts
cp $new/looks.js $new/beast.js $new/animals-b.js $build/t5/prototype5/
cp feedback/cards/saw-teeth/mutations.js $build/t5/prototype5/mutations.js
cp $new/looks.js $new/beast.js $new/animals-b.js $new/mutations.js $build/prototype5/
cp $build/t2/game-make/src/places/arena.ts $build/t2/game-make/src/places/arena-last.ts
cp $card/arena.ts $build/t2/game-make/src/places/arena.ts
cp $card/signature.js $card/arenas4.js feedback/book/
cp $card/start/*.png feedback/book/start/
patch -s -p1 < $card/book.patch
echo "in; now run $build/build.sh"
