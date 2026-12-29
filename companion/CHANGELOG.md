# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.

### Fixed

- The module keeps trying to connect. It used to give up after five attempts, and show no actions until it was connected.
- Buttons respond right away. They used to wait for the next poll.
- Several actions on one button run in the right order.
- A slow answer from the matrix no longer counts as a failure after half a second.

## [1.0.3]

- Last release for Companion 2.
