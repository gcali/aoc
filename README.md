# AoC 2018

Vue.js based website displaying (some) solutions to the problems of the [Advent of Code 2018](https://adventofcode.com/).

The website is deployed [here](https://gcali.github.io/aoc2018); to host it locally, run the following commands

```
npm install
npm run serve
```
## Docker image

Pushes to `master` build `ghcr.io/gcali/aoc` (tags `latest` and `sha-<commit>`): nginx on port 8080
serving the site under `/aoc/`, with `/` redirecting there. It runs with a read-only root filesystem
if `/tmp` is a tmpfs.
