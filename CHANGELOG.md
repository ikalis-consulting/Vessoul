# Changelog

Changes to the documentation and the rules. For code changes, see the [commit history](https://github.com/ikalis-consulting/Vessoul/commits/main).

## 2026-12-29: documentation set

### Added

- **Numbered rules.** The project knowledge is now in [Rules](docs/RULES.md). Each rule has a number to cite, and each decision rule says what would break it.
- **[Method](docs/METHOD.md).** Worked rankings show four things an average can hide, including how adding an option can change who leads.
- **[Conformance](docs/CONFORMANCE.md).** Compares all 34 required rules with the code, and lists eight open questions with a suggested answer for each.
- **[Pilot guide](docs/PILOT.md).** A 30-minute session, a four-week pilot, fair counting and a record to copy.
- **[Architecture](docs/ARCHITECTURE.md).** Diagrams, limits, who receives what, and which files change together.
- [Contributing](CONTRIBUTING.md), [Security](SECURITY.md) and a pull request form.
- `scripts/check-docs.mjs`, which checks links, rule numbers and worked examples.

### Changed

- The README explains the product. Before, it held the first Lovable prompt.
- `AGENTS.md` points AI tools to the rules.

### Corrected in the rules

- Removed the second copy of the text.
- Added `/join` to the page list. The app has it and the list didn't.
- Pointed out two cases that "acceptance when the first choice lost" doesn't cover. The [suggested handling](docs/PILOT.md#two-gaps-in-meas-03) isn't decided.

The meaning of the rules didn't change, and neither did any app code.
