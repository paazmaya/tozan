# tozan (当山)

> Index filesystem by creating metadata database

[![Node.js CI](https://github.com/paazmaya/tozan/actions/workflows/linting-and-unit-testing.yml/badge.svg)](https://github.com/paazmaya/tozan/actions/workflows/linting-and-unit-testing.yml)
[![codecov](https://codecov.io/gh/paazmaya/tozan/branch/main/graph/badge.svg)](https://codecov.io/gh/paazmaya/tozan)
[![FOSSA Status](https://app.fossa.io/api/projects/git%2Bgithub.com%2Fpaazmaya%2Ftozan.svg?type=shield)](https://app.fossa.io/projects/git%2Bgithub.com%2Fpaazmaya%2Ftozan?ref=badge_shield)
[![DeepSource](https://deepsource.io/gh/paazmaya/tozan.svg/?label=active+issues&show_trend=true&token=5S_Ijf0eG_jzMUpAb3Dwn7CU)](https://deepsource.io/gh/paazmaya/tozan/?ref=repository-badge)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=paazmaya_tozan&metric=code_smells)](https://sonarcloud.io/dashboard?id=paazmaya_tozan)

Go trough the files under a given directory, generate a hash of each of the files (which by default is SHA1), and store the hashes to a SQLite database (which by default is in memory).
In case the given file was already listed in the database, its entry will be updated.

Please note that the minimum supported version of [Node.js](https://nodejs.org/en/) is `24.12.0`, which is [the active Long Term Support (LTS) version](https://github.com/nodejs/Release#release-schedule).

## Background for the project name

The name of the project (Tozan, 当山) is for honouring the legacy of a certain master from the Ryukyu archipelago, Japan, who contributed to the martial arts that we today know as **karate** and **ryukyu kobujutsu**.

[Read more about why these martial arts are important for me at `karatejukka.fi`.](https://karatejukka.fi)

## Installation

Install via `npm`, as a global command line utility:

```sh
[sudo] npm install --global tozan
```

Tozan has no native add-on or OpenSSL dependency. Hashes are calculated with the
runtime's `node:crypto` implementation, and metadata is stored with `node:sqlite`.

## Command line options

Easiest way to see the supported options, is to execute with help output:

```sh
tozan --help
```

The most recent major version has the similar output to the following:

```sh
tozan [options] <directory>

  -h, --help                   Help and usage instructions
  -V, --version                Version number
  -D, --database String        SQLite database to use - default: :memory:
  -C, --check-integrity        Check files against an existing database without updating it
      --original-directory String
                               Original directory in the database when checking recovered files
  -H, --hash String            Hashing algorithm - default: sha1
  -i, --ignore-dot-files       Ignore files and directories that begin with a dot

Version 8.0.0
```

The database path uses SQLite's usual filename rules. The special path `:memory:`
creates an in-memory database.

## Checking recovered files

Use `--check-integrity` (`-C`) with the same database and hash algorithm used
for indexing. If the files were recovered to a different directory, provide
the old path with `--original-directory`. The original directory does not need
to exist.

```sh
tozan -D photos.sqlite -H sha256 /old/photos
tozan -C -D photos.sqlite -H sha256 --original-directory /old/photos /recovered/photos
```

This checks `/recovered/photos/trip/1.jpg` against the entry for
`/old/photos/trip/1.jpg`. Only files present in the recovered directory are
checked, so a partial recovery is valid. The database is opened read-only. The
command exits with status 1 if a file is unlisted, unreadable or changed, or if
there are no files to check.

## Using programmatically

First install as a dependency:

```sh
npm install --save tozan
```

Use in a Node.js script:

```js
import tozan from 'tozan';

tozan('directory-for-scanning', {
  ignoreDotFiles: true, // Ignore files and directories that begin with a dot
  algorithm: 'sha512', // Hash algorithm to use
  database: 'tozan-meta.sqlite' // Possible database file to be used with SQLite
});
```

Pass `checkIntegrity: true` and optionally `originalDirectory` to check files.
The return value is `true` when all checked files match.

The default algorithm is SHA-1. Explicitly passing an empty or `null` algorithm
uses SHA-256 for compatibility with OpenSSL's empty-algorithm default. Algorithm
availability follows the runtime's `node:crypto` implementation; unsupported
algorithms return `false` for that file rather than stopping the whole scan.

The package is strict TypeScript ESM at runtime and includes declarations and
source maps. Existing `tozan/lib/*.js` import paths remain available as
compatibility subpath exports.

## Node.js, Bun, and Deno

Node.js 24.12+, Bun 1.4.5+, and Deno 2.9.10+ are release-tested. Run all
representative package and CLI probes with `npm run probe:runtimes`.

For a manual Deno test, use narrowly scoped permissions:

```sh
npm run build
deno run --allow-read=. --allow-write=./tozan.sqlite \
  ./dist/bin/tozan.js --database ./tozan.sqlite .
```

Allowing the database's parent directory rather than a single file may be needed
when SQLite creates sidecar files. Package consumers should grant only the read
paths they scan and the write path containing their database. Add
`--allow-env` only if the selected Deno version's Node compatibility layer
requests a specific environment variable; do not use `--allow-all`.

## Contributing

First thing to do is to file [an issue](https://github.com/paazmaya/tozan/issues).
Then possibly open a Pull Request for solving the given issue.
[Oxlint](https://oxc.rs/docs/guide/usage/linter.html) is used for linting the code, please use it by doing:

```sh
npm install
npm run lint
```

The TypeScript tests use Node's `node:test` type stripping and can be executed
with `npm test`. Run `npm run check` for type checking, linting, coverage,
package-content checks, and Node.js/Bun/Deno runtime probes. Coverage
thresholds are 90% for lines and functions and 80% for branches.
The generated `dist` directory is ignored by source control. Run
`npm run build` before an explicit package or publish operation; `.npmignore`
allows the compiled package files through the npm `files` allowlist.

The emitted package and CLI are release-tested on Node.js 24.12+, Bun 1.4.5+,
and Deno 2.9.10+. Deno receives read/write permissions for fixture files and
the temporary SQLite database. Hashing and database persistence use
`node:crypto` and `node:sqlite` compatibility modules rather than native addons.

## Releasing

The repository intentionally keeps `ignore-scripts=true`. Before publishing:

1. Update the package version and this changelog.
2. Run `npm ci --ignore-scripts` and `npm run check`. This performs type
   checking, linting, coverage, package-content inspection, and Node.js/Bun/Deno
   API and CLI probes.
3. Run `npm run build` explicitly, then create a tarball with
   `npm pack --pack-destination <temporary-directory>`.
4. Verify that the archive contains `dist/index.js`, declarations/maps,
   `dist/bin/tozan.js`, and the compatibility `dist/lib/*.js` exports.
5. Publish the verified artifact with `npm publish --ignore-scripts`.

`prepack` builds only when lifecycle scripts are explicitly enabled; it is not
part of the normal release path under the committed npm configuration.

## Version history

[Changes happening across different versions and upcoming changes are tracked in the `CHANGELOG.md` file.](CHANGELOG.md)

## License

Licensed under [the MIT license](LICENSE).

Copyright (c) [Juga Paazmaya](https://paazmaya.fi) <paazmaya@yahoo.com>

[![FOSSA Status](https://app.fossa.io/api/projects/git%2Bgithub.com%2Fpaazmaya%2Ftozan.svg?type=large)](https://app.fossa.io/projects/git%2Bgithub.com%2Fpaazmaya%2Ftozan?ref=badge_large)
