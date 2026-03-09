const catalogConfig = {
  uri: "https://pecelerowicz.github.io/connect-nm-catalog",
  title: "CONNECT-NM Data Catalogue",
  description: "Catalogue of CONNECT-NM dataset metadata.",
  publisher: "CONNECT-NM"
};

const fields = {
  datasetTitle: document.getElementById("datasetTitle"),
  datasetDescription: document.getElementById("datasetDescription"),
  datasetIdentifier: document.getElementById("datasetIdentifier"),
  creator: document.getElementById("creator"),
  license: document.getElementById("license"),
  accessRights: document.getElementById("accessRights"),
  keywords: document.getElementById("keywords"),
  distributionIdentifier: document.getElementById("distributionIdentifier"),
  accessUrl: document.getElementById("accessUrl")
};

const output = document.getElementById("output");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

function escapeTurtleString(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n");
}

function iriOrFallback(value, fallback) {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return `<${trimmed}>`;
  }
  return fallback;
}

function stringTriple(predicate, value) {
  if (!value.trim()) return null;
  return `    ${predicate} "${escapeTurtleString(value.trim())}" ;`;
}

function keywordsTriples(rawKeywords) {
  const items = rawKeywords
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (items.length === 0) return null;

  const serialized = items
    .map((item) => `"${escapeTurtleString(item)}"`)
    .join(", ");

  return `    dcat:keyword ${serialized} ;`;
}

function generateTurtle() {
  const datasetTitle = fields.datasetTitle.value;
  const datasetDescription = fields.datasetDescription.value;
  const datasetIdentifier = fields.datasetIdentifier.value;
  const creator = fields.creator.value;
  const license = fields.license.value;
  const accessRights = fields.accessRights.value;
  const keywords = fields.keywords.value;
  const distributionIdentifier = fields.distributionIdentifier.value;
  const accessUrl = fields.accessUrl.value;

  const datasetIRI = iriOrFallback(datasetIdentifier, "<https://example.org/dataset>");
  const distributionIRI = iriOrFallback(accessUrl, "<https://example.org/distribution>");
  const catalogIRI = `<${catalogConfig.uri}>`;

  const datasetLines = [
    `@prefix dcat: <http://www.w3.org/ns/dcat#> .`,
    `@prefix dcterms: <http://purl.org/dc/terms/> .`,
    ``,
    `${catalogIRI} a dcat:Catalog ;`,
    `    dcterms:title "${escapeTurtleString(catalogConfig.title)}" ;`,
    `    dcterms:description "${escapeTurtleString(catalogConfig.description)}" ;`,
    `    dcterms:publisher "${escapeTurtleString(catalogConfig.publisher)}" ;`,
    `    dcat:dataset ${datasetIRI} .`,
    ``,
    `${datasetIRI} a dcat:Dataset ;`
  ];

  const datasetProperties = [
    stringTriple("dcterms:title", datasetTitle),
    stringTriple("dcterms:description", datasetDescription),
    stringTriple("dcterms:identifier", datasetIdentifier),
    stringTriple("dcterms:creator", creator),
    stringTriple("dcterms:license", license),
    stringTriple("dcterms:accessRights", accessRights),
    keywordsTriples(keywords),
    `    dcat:distribution ${distributionIRI} .`
  ].filter(Boolean);

  const distributionLines = [
    ``,
    `${distributionIRI} a dcat:Distribution ;`,
    ...(distributionIdentifier.trim()
      ? [`    dcterms:identifier "${escapeTurtleString(distributionIdentifier.trim())}" ;`]
      : []),
    ...(accessUrl.trim()
      ? [`    dcterms:accessURL <${accessUrl.trim()}> .`]
      : [`    dcterms:accessURL <https://example.org/access> .`])
  ];

  if (datasetProperties.length > 0) {
    const lastIndex = datasetProperties.length - 1;
    datasetProperties[lastIndex] = datasetProperties[lastIndex].replace(/;$/, ".");
  }

  const turtle = [...datasetLines, ...datasetProperties, ...distributionLines].join("\n");
  output.textContent = turtle;
  return turtle;
}

Object.values(fields).forEach((field) => {
  field.addEventListener("input", generateTurtle);
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    copyBtn.textContent = "Skopiowano";
    setTimeout(() => {
      copyBtn.textContent = "Kopiuj";
    }, 1200);
  } catch {
    copyBtn.textContent = "Błąd";
    setTimeout(() => {
      copyBtn.textContent = "Kopiuj";
    }, 1200);
  }
});

downloadBtn.addEventListener("click", () => {
  const content = generateTurtle();
  const blob = new Blob([content], { type: "text/turtle;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "metadata.ttl";
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
});

generateTurtle();