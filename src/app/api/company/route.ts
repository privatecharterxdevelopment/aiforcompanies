import { NextRequest, NextResponse } from "next/server";

// Search Wikidata for companies by name — completely free, no API key
export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q");
  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    // Use Wikidata SPARQL to search for companies/organizations
    const sparql = `
      SELECT DISTINCT ?item ?itemLabel ?itemDescription ?logo ?website ?industry ?industryLabel ?employees ?founded ?country ?countryLabel WHERE {
        SERVICE wikibase:mwapi {
          bd:serviceParam wikibase:endpoint "www.wikidata.org";
          bd:serviceParam wikibase:api "EntitySearch";
          bd:serviceParam mwapi:search "${query.replace(/"/g, '\\"')}";
          bd:serviceParam mwapi:language "en".
          ?item wikibase:apiOutputItem mwapi:item.
        }
        # Must be an instance of company, business, organization, or enterprise
        ?item wdt:P31/wdt:P279* ?type.
        VALUES ?type { wd:Q4830453 wd:Q783794 wd:Q6881511 wd:Q891723 wd:Q43229 wd:Q3918 }
        OPTIONAL { ?item wdt:P154 ?logo. }
        OPTIONAL { ?item wdt:P856 ?website. }
        OPTIONAL { ?item wdt:P452 ?industry. }
        OPTIONAL { ?item wdt:P1128 ?employees. }
        OPTIONAL { ?item wdt:P571 ?founded. }
        OPTIONAL { ?item wdt:P17 ?country. }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 10
    `;

    const sparqlUrl = `https://query.wikidata.org/sparql?query=${encodeURIComponent(sparql)}&format=json`;

    const res = await fetch(sparqlUrl, {
      headers: {
        Accept: "application/sparql-results+json",
        "User-Agent": "AIForCompanies/1.0",
      },
    });

    if (!res.ok) {
      // Fallback: use Wikidata entity search API (simpler, always works)
      return await fallbackSearch(query);
    }

    const data = await res.json();
    const seen = new Set<string>();
    const results = [];

    for (const binding of data.results?.bindings || []) {
      const id = binding.item?.value?.split("/").pop();
      if (!id || seen.has(id)) continue;
      seen.add(id);

      const name = binding.itemLabel?.value;
      if (!name || name === id) continue;

      // Extract domain from website URL
      let domain = "";
      if (binding.website?.value) {
        try {
          domain = new URL(binding.website.value).hostname.replace("www.", "");
        } catch {}
      }

      results.push({
        id,
        name,
        description: binding.itemDescription?.value || "",
        domain,
        industry: binding.industryLabel?.value || "",
        employees: binding.employees?.value ? parseInt(binding.employees.value) : null,
        founded: binding.founded?.value ? binding.founded.value.substring(0, 4) : null,
        country: binding.countryLabel?.value || "",
        logo: binding.logo?.value || null,
        // Free favicon from Google
        favicon: domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : null,
      });
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Wikidata search error:", error);
    return await fallbackSearch(query);
  }
}

// Simpler fallback using Wikidata entity search
async function fallbackSearch(query: string) {
  try {
    const res = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=en&limit=10&format=json&origin=*`,
      { headers: { "User-Agent": "AIForCompanies/1.0" } }
    );
    const data = await res.json();

    const results = (data.search || []).map(
      (item: { id: string; label: string; description?: string }) => ({
        id: item.id,
        name: item.label,
        description: item.description || "",
        domain: "",
        industry: "",
        employees: null,
        founded: null,
        country: "",
        logo: null,
        favicon: null,
      })
    );

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
