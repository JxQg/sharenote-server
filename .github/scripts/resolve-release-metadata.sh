#!/usr/bin/env bash
set -euo pipefail

tag_name="${GITHUB_REF_NAME:?GITHUB_REF_NAME is required}"
version="${tag_name#v}"
docker_image_name="${DOCKER_IMAGE_NAME:-}"
output_file="${GITHUB_OUTPUT:?GITHUB_OUTPUT is required}"

if [[ ! "${tag_name}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.-]+)?$ ]]; then
  echo "::error::Release tags must look like v1.2.3, optionally with a suffix."
  exit 1
fi

if [[ -z "${docker_image_name}" ]]; then
  echo "::error::Repository variable DOCKER_IMAGE_NAME is required."
  exit 1
fi

{
  echo "tag_name=${tag_name}"
  echo "version=${version}"
  echo "image_name=${docker_image_name}"
  echo "image_version_tag=${docker_image_name}:${tag_name}"
  echo "image_latest_tag=${docker_image_name}:latest"
} >> "${output_file}"
