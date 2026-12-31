# Source provenance

The cloud adapter was extracted from Magpie Workbench revision
aa63f02c1d35bcd7125d39e20c753e8400672158.

The complete upstream npm package @kevinfx/magpie-wps-lingxi@0.3.7 is
preserved unmodified in vendor/, with its MIT license, README, changelog,
package metadata, registry entry and icon. vendor/source.json records the
registry URL, SHA-512 archive integrity and SHA-256 of every upstream file.
The archive integrity matches the original adapter package-lock.json.
The upstream GitHub repository returned 404 when retrieving this baseline.

The cloud adapter imports vendor/index.mjs. The upstream ws dependency remains
pinned to 8.23.0 by the root package manifest and lockfile. No login, account,
model request, refresh or check-in logic in the upstream source was changed.
Account data and deployment credentials are excluded.
