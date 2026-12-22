# @missue/client

Build the macOS x64 application from this directory using Node.js 22.24 or 24.24 and Yarn Classic. Install the root workspace first so webpack can resolve the shared GitHub client.

```sh
(cd .. && sfw yarn install --frozen-lockfile --ignore-scripts)
sfw yarn install --frozen-lockfile --ignore-scripts
INPUT_URL="https://github.com/your/private-todo/issues" sfw yarn run build
```

## Start the application

Set `GITHUB_TOKEN` in your local environment before launching the executable. The app reads it at runtime to sync cross-reference issues. The build no longer embeds the token in the distributable.

```sh
./dist/missue-darwin-x64/missue.app/Contents/MacOS/missue
```

The client uses an isolated preload script on the configured GitHub repository. External pages and child frames cannot request the sync token. The build creates an unsigned local app and preserves existing output directories.
