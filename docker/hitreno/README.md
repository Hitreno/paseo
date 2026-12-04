# Hitreno image patches

The release workflow builds from an archive of the upstream commit in `paseo-base`.
The Hitreno branch holds the packaging and patch series, not the patched sources.
The stock upstream `patches/` directory still belongs to `npm ci`.

## Upgrade Paseo

Set `paseo-base` to the upstream release commit (reachable in this fork's Git
history). Prepare the Docker build context locally, in a new directory:

```sh
source_dir=$(mktemp -d)/source
bash docker/hitreno/prepare-paseo.sh "$source_dir"
docker build -f "$source_dir/docker/base/Dockerfile" "$source_dir"
```

Keep patches in application order in `patches/paseo/series`. If a patch conflicts
or upstream already absorbed it, update or remove it and prepare a fresh tree.
Run affected tests before pushing the next `hitreno-v<VERSION>-<ITERATION>` tag.
The workflow smoke-tests the image before publishing
`ghcr.io/hitreno/paseo:<VERSION>-<ITERATION>-base`.

## Upgrade Pi

Update `pi-version`. List patches to the installed npm package in
`patches/pi/series` (currently empty). CI checks and applies the series to a
clean installation before publication. The downstream tools Dockerfile uses
that same series and needs `docker/hitreno/` in its Docker build context.
The base image itself does not install Pi. Changes to the Paseo side of Pi
integration belong in `patches/paseo/`.
