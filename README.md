# Disclosure Atlas

Explore UFO and UAP reports from 1937 to 2026. Rotate the globe, select a point to open its records, or narrow the view by year, location, collection and assessment.

## What the atlas covers

| Collection | Coverage |
| --- | ---: |
| Indexed records and case accounts | 18,061 |
| Records with map locations | 13,363 |
| Countries and territories represented on the globe | 66 |
| Separately indexed U.S. disclosure files | 602 |

**Records** includes undated entries and reports with locations too broad to plot. **Releases** searches the U.S. PURSUE index through December 11, 2026. Search for `Erstein` to find a December 1944 patrol report on page 15 of a file released in May 2026. Both views offer CSV downloads.

Some records refer to the same event. Markers can correspond to a town, reporting station or approximate patrol area. Agency coverage and publication practices shape the map. An unidentified observation does not establish an extraterrestrial origin.

## Running locally

Serve the repository root over HTTP. The browser loads the JSON files directly.

```sh
python3 -m http.server 8000
```

Open [the local atlas](http://localhost:8000/). No build, API keys or package installation are required.

## Data and attribution

- `reports.json` contains catalog entries and selected case accounts. `uk.json` links to UK Ministry of Defence annual reports.
- `files.json` and `terms.json` provide release metadata and an index of selected words with page references. Text recognition can introduce errors. Consult the original scans for context.
- Project Blue Book folder metadata and geographic matches are adapted from [Encounter Atlas](https://encounteratlas.com/datasets/) and [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mapping filters and selected date corrections were applied.
- Other collections include CNES GEIPAN, the FAA, AARO, Sky Canada, Australian archives, Brazil’s COMDABRA, Argentina’s CEFAe, Chile’s SEFAA and [UK Ministry of Defence records](https://www.gov.uk/government/publications/ufo-reports-in-the-uk) under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- The release search uses the [PURSUE Index](https://pursueindex.com/cite/) and [PURSUE Tracker](https://pursueufotracker.com/revisions). The two videos are silent, compressed copies of U.S. Navy FLIR1 and Go Fast footage.
- Map data includes Natural Earth and WebGL Earth. Licenses are included for [D3](d3-license.txt), [Lucide](lucide-icons-license.txt) and [DM Sans](dmsans.txt).

Open **Sources** in the atlas for collection links, date conventions and limitations.
