#!/bin/sh
# Puts every achievement card on the Buttons page of the creature book. Run once, from anywhere; then feedback/book-build/build.sh.
set -e
cd "$(dirname "$0")/../../.."
card=feedback/cards/awards book=feedback/book
[ ! -e $book/awards ] || { echo "awards is there already: this has been run before"; exit 1; }
patch --dry-run -s -p1 < $card/book.patch
cp -R $card/awards $book/awards
cp $card/awards.json $book/awards.json
cp $card/start-awards.png $book/start/awards.png
patch -s -p1 < $card/book.patch
echo "in; now run feedback/book-build/build.sh"
