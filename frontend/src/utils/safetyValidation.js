export const FIXED_GENOMICS_DISCLAIMER =
  "Exploratory genomics display only. These markers are not used to generate real-world care directives or personalized scoring in this prototype.";

export const FIXED_EDUCATION_DISCLAIMER = "For educational discussion only.";

const ALLOWED_GENES = ["CYP1A1", "CYP1B1", "COMT", "ESR1", "FSHR"];

const DEFAULT_MARKERS = [
  { gene: "CYP1A1", variant: "rs4646903", genotype: "AG" },
  { gene: "ESR1", variant: "rs9340799", genotype: "AG" },
  { gene: "COMT", variant: "rs4680", genotype: "GA" },
];

const PROHIBITED_TEXT_PATTERNS = [
  /\b\d+(\.\d+)?\s?(mg|mcg|g|ml)\b/i,
  /\b(start|prescribe|titrate|titration|protocol|regimen|therapy of choice)\b/i,
  /\b(recommended dose|starting dose|dosing guidance)\b/i,
  /\b(best choice|recommended treatment|first-line|preferred therapy|should take|use oral|use transdermal)\b/i,
  /\b(fast|slow) metabolizer\b/i,
  /\b(prediction|predictive|risk score|low risk|high risk|good candidate|safe for)\b/i,
];

function collectStrings(value) {
  if (typeof value === "string") {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectStrings);
  }

  if (value && typeof value === "object") {
    return Object.values(value).flatMap(collectStrings);
  }

  return [];
}

export function validateEducationContent(content) {
  const strings = collectStrings(content);

  const violations = strings.filter((entry) =>
    PROHIBITED_TEXT_PATTERNS.some((pattern) => pattern.test(entry)),
  );

  const hasDiscussionLabels = Array.isArray(content)
    && content.every((entry) => entry.discussionOnlyLabel === FIXED_EDUCATION_DISCLAIMER);

  return {
    valid: violations.length === 0 && hasDiscussionLabels,
    violations,
  };
}

export function validateGenomicsPanel(panel) {
  const strings = collectStrings(panel);
  const violations = strings.filter((entry) =>
    PROHIBITED_TEXT_PATTERNS.some((pattern) => pattern.test(entry)),
  );

  const genes = new Set(
    Array.isArray(panel?.markers) ? panel.markers.map((marker) => marker?.gene).filter(Boolean) : [],
  );

  const disallowedGenes = [...genes].filter((gene) => !ALLOWED_GENES.includes(gene));
  return {
    valid:
      panel?.display_only === true
      && panel?.disclaimer === FIXED_GENOMICS_DISCLAIMER
      && Array.isArray(panel?.markers)
      && panel.markers.length >= 3
      && violations.length === 0
      && disallowedGenes.length === 0,
    violations,
    disallowedGenes,
  };
}

export function getSafeEducationContent(content) {
  const result = validateEducationContent(content);

  return {
    content: result.valid ? content : [],
    validation: result,
  };
}

export function getSafeGenomicsPanel(panel) {
  const sourceValidation = validateGenomicsPanel(panel);
  const sanitizedMarkers = Array.isArray(panel?.markers)
    ? panel.markers
        .filter(
          (marker) =>
            ALLOWED_GENES.includes(marker?.gene)
            && typeof marker?.variant === "string"
            && typeof marker?.genotype === "string",
        )
        .map((marker) => ({
          gene: marker.gene,
          variant: marker.variant,
          genotype: marker.genotype,
        }))
    : [];

  const safePanel = sourceValidation.valid
    ? {
        display_only: true,
        disclaimer: FIXED_GENOMICS_DISCLAIMER,
        markers: sanitizedMarkers,
      }
    : {
        display_only: true,
        disclaimer: FIXED_GENOMICS_DISCLAIMER,
        markers: DEFAULT_MARKERS,
      };

  return {
    panel: safePanel,
    sourceValidation,
    validation: validateGenomicsPanel(safePanel),
  };
}

export function validateWeek4Safety({ educationContent, genomicsPanel }) {
  const education = validateEducationContent(educationContent);
  const genomics = validateGenomicsPanel(genomicsPanel);

  return {
    valid: education.valid && genomics.valid,
    education,
    genomics,
  };
}
