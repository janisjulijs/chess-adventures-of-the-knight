# Builds the Google Play bundle (.aab) and an .apk for testing on a phone.
# Needs aapt2, dalvik-exchange, zipalign, apksigner, libandroid-23-java and BUNDLETOOL=path/to/bundletool.jar
set -e
: "${KEY:?set KEY to your upload key file}" "${KEY_PASS:?set KEY_PASS to its password}" "${BUNDLETOOL:?set BUNDLETOOL to bundletool.jar}"
export KEY_PASS JAVA_TOOL_OPTIONS= _JAVA_OPTIONS=
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out;mkdir -p out/classes out/gen out/base/manifest out/base/dex
aapt2 compile --dir res -o out/res.zip
link(){ aapt2 link -I $J --manifest AndroidManifest.xml -A assets --min-sdk-version 24 --target-sdk-version 36 --auto-add-overlay "$@" out/res.zip; }
link --java out/gen -o out/u.apk
link --proto-format -o out/p.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d out/classes $(find src out/gen -name '*.java') 2>&1 | grep -v -i warning || true
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/classes
# bundle for Google Play
(cd out/base && unzip -q ../p.apk && mv AndroidManifest.xml manifest/ && cp ../classes.dex dex/ && zip -qr ../base.zip .)
java -jar "$BUNDLETOOL" build-bundle --modules=out/base.zip --output=out/knight.aab
jarsigner -keystore "$KEY" -storepass:env KEY_PASS -sigalg SHA256withRSA -digestalg SHA-256 out/knight.aab upload | tail -1
# apk for testing
(cd out && zip -q u.apk classes.dex)
zipalign -f -p 4 out/u.apk out/a.apk
apksigner sign --ks "$KEY" --ks-pass env:KEY_PASS --ks-key-alias upload --out out/knight.apk out/a.apk
java -jar "$BUNDLETOOL" validate --bundle=out/knight.aab >/dev/null
aapt dump badging out/knight.apk | grep -E "^package|sdk|target|launch|permission|application:"
ls -la out/*.aab out/knight.apk
