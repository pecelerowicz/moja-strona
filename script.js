const fields = {
  researchLine: document.getElementById("researchLine"),
  projectName: document.getElementById("projectName"),

  datasetTitle: document.getElementById("datasetTitle"),
  datasetDescription: document.getElementById("datasetDescription"),
  datasetIdentifier: document.getElementById("datasetIdentifier"),
  creator: document.getElementById("creator"),
  license: document.getElementById("license"),
  accessRights: document.getElementById("accessRights"),
  keywords: document.getElementById("keywords"),

  accessUrl: document.getElementById("accessUrl")
};

const output = document.getElementById("output");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

function escapeTurtle(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n");
}

function slugify(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function keywordsLine(raw) {
  const items = raw
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

  if (!items.length) return null;

  return `    dcat:keyword ${items.map((x) => `"${escapeTurtle(x)}"`).join(", ")} ;`;
}

function generate() {
  const rl = fields.researchLine.value.trim();
  const project = fields.projectName.value.trim();
  const title = fields.datasetTitle.value.trim();
  const desc = fields.datasetDescription.value.trim();
  const id = fields.datasetIdentifier.value.trim();
  const creator = fields.creator.value.trim();
  const license = fields.license.value.trim();
  const rights = fields.accessRights.value.trim();
  const keywords = fields.keywords.value.trim();
  const accessUrl = fields.accessUrl.value.trim();

  const projectSlug = slugify(project || "project");
  const titleSlug = slugify(title || "dataset");

  const datasetURI = id.startsWith("http")
    ? `<${id}>`
    : `<https://connect-nm.example.org/dataset/${rl}/${projectSlug}/${titleSlug}>`;

  const distributionURI = accessUrl.startsWith("http")
    ? `<${accessUrl}#distribution>`
    : `<https://connect-nm.example.org/distribution/${rl}/${projectSlug}/${titleSlug}>`;

  const lines = [
    "@prefix dcat: <http://www.w3.org/ns/dcat#> .",
    "@prefix dct: <http://purl.org/dc/terms/> .",
    "",

    "<https://connect-nm.example.org/catalog/connect-nm> a dcat:Catalog ;",
    '    dct:title "CONNECT-NM Catalogue" ;',
    `    dcat:catalog <https://connect-nm.example.org/catalog/${rl}> .`,
    "",

    `<https://connect-nm.example.org/catalog/${rl}> a dcat:Catalog ;`,
    `    dct:title "Research Line ${escapeTurtle(rl)}" ;`,
    `    dcat:catalog <https://connect-nm.example.org/catalog/${rl}/${projectSlug}> .`,
    "",

    `<https://connect-nm.example.org/catalog/${rl}/${projectSlug}> a dcat:Catalog ;`,
    `    dct:title "${escapeTurtle(project || "Unnamed Project")}" ;`,
    `    dcat:dataset ${datasetURI} .`,
    "",

    `${datasetURI} a dcat:Dataset ;`,
    `    dct:title "${escapeTurtle(title)}" ;`,
    `    dct:description "${escapeTurtle(desc)}" ;`,
    `    dct:identifier "${escapeTurtle(id)}" ;`,
    `    dct:creator "${escapeTurtle(creator)}" ;`,
    `    dct:license "${escapeTurtle(license)}" ;`,
    `    dct:accessRights "${escapeTurtle(rights)}" ;`
  ];

  const kw = keywordsLine(keywords);
  if (kw) {
    lines.push(kw);
  }

  lines.push(`    dcat:distribution ${distributionURI} .`);
  lines.push("");

  lines.push(`${distributionURI} a dcat:Distribution ;`);

  if (accessUrl.startsWith("http")) {
    lines.push(`    dcat:accessURL <${accessUrl}> .`);
  } else {
    lines.push(`    dcat:accessURL <https://example.org/landing-page> .`);
  }

  output.textContent = lines.join("\n");
}

Object.values(fields).forEach((el) => {
  el.addEventListener("input", generate);
  el.addEventListener("change", generate);
});

copyBtn.onclick = async () => {
  await navigator.clipboard.writeText(output.textContent);
};

downloadBtn.onclick = () => {
  const blob = new Blob([output.textContent], { type: "text/turtle" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "metadata.ttl";
  a.click();

  URL.revokeObjectURL(url);
};

generate();