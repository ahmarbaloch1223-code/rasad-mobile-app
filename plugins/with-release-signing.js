const { withAppBuildGradle } = require('@expo/config-plugins');

const signingConfiguration = `
def rasadReleaseSigningProperties = [
    storeFile: project.findProperty("RASAD_RELEASE_STORE_FILE"),
    storePassword: project.findProperty("RASAD_RELEASE_STORE_PASSWORD"),
    keyAlias: project.findProperty("RASAD_RELEASE_KEY_ALIAS"),
    keyPassword: project.findProperty("RASAD_RELEASE_KEY_PASSWORD")
]
def rasadReleaseSigningConfigured = rasadReleaseSigningProperties.values().every {
    it != null && !it.toString().trim().isEmpty()
}
def rasadReleaseBuildRequested = gradle.startParameter.taskNames.any {
    it.toLowerCase().contains("release")
}
if (rasadReleaseBuildRequested && !rasadReleaseSigningConfigured) {
    throw new GradleException(
        "Release signing is not configured. Add RASAD_RELEASE_STORE_FILE, " +
        "RASAD_RELEASE_STORE_PASSWORD, RASAD_RELEASE_KEY_ALIAS, and " +
        "RASAD_RELEASE_KEY_PASSWORD to your user-level Gradle properties."
    )
}

android {
    signingConfigs {
        if (rasadReleaseSigningConfigured) {
            release {
                storeFile file(rasadReleaseSigningProperties.storeFile)
                storePassword rasadReleaseSigningProperties.storePassword
                keyAlias rasadReleaseSigningProperties.keyAlias
                keyPassword rasadReleaseSigningProperties.keyPassword
            }
        }
    }
    buildTypes {
        release {
            signingConfig = rasadReleaseSigningConfigured ? signingConfigs.release : null
        }
    }
}
`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes('rasadReleaseSigningProperties')) {
      config.modResults.contents += signingConfiguration;
    }
    return config;
  });
};
