# Chess: Adventures of the Knight

A chess dungeon puzzle game. You are the knight. Every time you move, every enemy moves too.

**Play:** https://janisjulijs.github.io/chess-adventures-of-the-knight/

On a phone, open the link and add it to your Home Screen. It then works offline.

## PC: TEST VERSION ONLY

**https://janisjulijs.github.io/chess-adventures-of-the-knight/pc/**

Play in the browser or download it. This is not the finished game.

## Build

    python3 build.py                 # website, app page and PC test version
    cd pc/windows && npm install && node build.js   # Windows app, TEST VERSION ONLY
    node src/check-floors.js         # checks that every floor can be won
    cd android && KEY=upload.keystore KEY_PASS=... BUNDLETOOL=bundletool.jar bash build.sh   # .aab for Google Play, .apk for testing

The Android build needs `aapt`, `aapt2`, `apksigner`, `zipalign`, `dalvik-exchange` and `libandroid-23-java` (Ubuntu packages), [bundletool](https://github.com/google/bundletool/releases), and your own upload key (alias `upload`), which never goes in this repository.

## Custom Floors server

One Node program with its own database file. It sits next to the website on the same machine, behind its nginx, at `/knight-api/`. It installs and updates with:

    curl -fsSL https://raw.githubusercontent.com/janisjulijs/chess-adventures-of-the-knight/main/server/install.sh | sudo bash

Then `sudo knight admin NAME` makes a player a moderator. `node server/test.mjs` runs the checks.

Fonts: Jersey 10 and Nunito Sans, both under the SIL Open Font License.
