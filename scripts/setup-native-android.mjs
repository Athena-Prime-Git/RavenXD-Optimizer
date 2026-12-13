import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidRoot = path.join(root, 'android');
const appId = 'com.ravenxd.optimizer';
const packagePath = appId.replaceAll('.', path.sep);
const javaRoot = path.join(androidRoot, 'app', 'src', 'main', 'java', packagePath);
const mainActivityPath = path.join(javaRoot, 'MainActivity.java');
const pluginSourcePath = path.join(root, 'native', 'android', 'RavenDevicePlugin.kt');
const pluginTargetPath = path.join(javaRoot, 'RavenDevicePlugin.kt');
const rootGradlePath = path.join(androidRoot, 'build.gradle');
const appGradlePath = path.join(androidRoot, 'app', 'build.gradle');

const fail = (message) => {
  console.error('[RavenXD native setup] ' + message);
  process.exit(1);
};

if (!fs.existsSync(androidRoot)) fail('Android project does not exist. Run npx cap add android first.');
if (!fs.existsSync(pluginSourcePath)) fail('Kotlin plugin source template is missing.');
if (!fs.existsSync(mainActivityPath)) fail('Expected MainActivity.java was not found.');
if (!fs.existsSync(rootGradlePath) || !fs.existsSync(appGradlePath)) {
  fail('Expected Gradle build files were not found.');
}

// Enable Kotlin only in the app module. Capacitor and third-party modules stay untouched.
let rootGradle = fs.readFileSync(rootGradlePath, 'utf8');
if (!rootGradle.includes('kotlin-gradle-plugin')) {
  const dependencyBlock = /(buildscript\\s*\\{[\\s\\S]*?dependencies\\s*\\{)/;
  if (!dependencyBlock.test(rootGradle)) fail('Could not locate buildscript dependencies in android/build.gradle.');
  rootGradle = rootGradle.replace(
    dependencyBlock,
    "$1\\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.0.21'"
  );
  fs.writeFileSync(rootGradlePath, rootGradle);
}

let appGradle = fs.readFileSync(appGradlePath, 'utf8');
if (!appGradle.includes("kotlin-android") && !appGradle.includes("org.jetbrains.kotlin.android")) {
  if (appGradle.includes("apply plugin: 'com.android.application'")) {
    appGradle = appGradle.replace(
      "apply plugin: 'com.android.application'",
      "apply plugin: 'com.android.application'\\napply plugin: 'kotlin-android'"
    );
  } else if (appGradle.includes('plugins {')) {
    appGradle = appGradle.replace('plugins {', "plugins {\\n    id 'org.jetbrains.kotlin.android' version '2.0.21'");
  } else {
    fail('Could not safely add Kotlin support to app/build.gradle.');
  }
  fs.writeFileSync(appGradlePath, appGradle);
}

fs.mkdirSync(javaRoot, { recursive: true });
fs.copyFileSync(pluginSourcePath, pluginTargetPath);

let mainActivity = fs.readFileSync(mainActivityPath, 'utf8');
if (!mainActivity.includes('RavenDevicePlugin')) {
  if (!mainActivity.includes('import com.getcapacitor.BridgeActivity;')) {
    fail('MainActivity does not match the expected Capacitor BridgeActivity template.');
  }
  mainActivity = mainActivity.replace(
    'import com.getcapacitor.BridgeActivity;',
    'import com.getcapacitor.BridgeActivity;\\nimport android.os.Bundle;\\nimport com.ravenxd.optimizer.RavenDevicePlugin;'
  );

  const classPattern = /public class MainActivity extends BridgeActivity\\s*\\{/;
  if (!classPattern.test(mainActivity)) fail('Could not locate MainActivity class declaration.');

  mainActivity = mainActivity.replace(
    classPattern,
    'public class MainActivity extends BridgeActivity {\\n    @Override\\n    public void onCreate(Bundle savedInstanceState) {\\n        registerPlugin(RavenDevicePlugin.class);\\n        super.onCreate(savedInstanceState);\\n    }'
  );
  fs.writeFileSync(mainActivityPath, mainActivity);
}

console.log('[RavenXD native setup] Kotlin enabled for the app module; RavenDevicePlugin copied and registered.');
