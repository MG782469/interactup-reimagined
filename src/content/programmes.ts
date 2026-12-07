// The programme facts live in content/programmes.json, so InteractUp's team can edit them
// without touching code (see docs/EDITING.md). Each fact is stored once: the College view,
// the share preview, the finder, the brief and the cost estimate all read the same numbers.
// The data is checked against the schema when the site builds (see ./index.ts).
import data from "../../content/programmes.json";

export const PROGRAMMES: unknown = data;
