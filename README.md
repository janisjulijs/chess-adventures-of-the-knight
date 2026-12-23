# Chess: Adventures of the Knight

A chess dungeon puzzle game. You are the knight. Every time you move, every enemy moves too.

**Play:** https://janisjulijs.github.io/chess-adventures-of-the-knight/

On a phone, open the link and add it to your Home Screen. It then works offline.

## Build

    python3 build.py                 # website and app page
    node src/check-floors.js         # checks that every floor can be won
    cd android && KEY_PASS=... bash build.sh

The Android build needs `aapt`, `apksigner`, `zipalign`, `dalvik-exchange` and `libandroid-23-java` (Ubuntu packages), and your own signing key as `android/knight.p12`.

Fonts: Jersey 10 and Nunito Sans, both under the SIL Open Font License.
