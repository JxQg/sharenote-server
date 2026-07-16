#!/usr/bin/env bash
set -euo pipefail

tag_name="${TAG_NAME:?TAG_NAME is required}"
version="${VERSION:?VERSION is required}"
release_notes_file="${RELEASE_NOTES_FILE:?RELEASE_NOTES_FILE is required}"

release_args=(--title "${tag_name}" --notes-file "${release_notes_file}")
if [[ "${version}" == *-* ]]; then
  release_args+=(--prerelease)
fi

if gh release view "${tag_name}" >/dev/null 2>&1; then
  gh release edit "${tag_name}" "${release_args[@]}"
else
  gh release create "${tag_name}" "${release_args[@]}"
fi
