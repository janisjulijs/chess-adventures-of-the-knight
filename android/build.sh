set -e
: "${KEY_PASS:?set KEY_PASS to your signing password}"
export JAVA_TOOL_OPTIONS= _JAVA_OPTIONS=
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out;mkdir -p out/classes
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J -J src/com/knightgame/adventures -F out/u.apk --min-sdk-version 24 --target-sdk-version 35
javac -nowarn -source 8 -target 8 -bootclasspath $J -d out/classes $(find src -name '*.java') 2>&1 | grep -v warning || true
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/classes
(cd out && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 out/u.apk out/a.apk
[ -f knight.p12 ] || keytool -genkeypair -keystore knight.p12 -storetype PKCS12 -alias knight -keyalg RSA -keysize 2048 -validity 10950 -storepass "$KEY_PASS" -dname "CN=Adventures of the Knight" 2>/dev/null
apksigner sign --ks knight.p12 --ks-pass env:KEY_PASS --ks-key-alias knight --out Chess-Adventures-of-the-Knight.apk out/a.apk
apksigner verify --verbose --min-sdk-version 24 Chess-Adventures-of-the-Knight.apk | head -5
aapt dump badging Chess-Adventures-of-the-Knight.apk | grep -E "^package|sdk|target|launch|permission|application:"
unzip -l Chess-Adventures-of-the-Knight.apk; ls -la *.apk
