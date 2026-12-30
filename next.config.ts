import { withDocs } from "@farming-labs/next/config";
import pageHistory from "./scripts/page-history.cjs";

// Next inlines this map into the server build, including OpenNext on Workers.
export default withDocs({
  env: { BLYP_PAGE_DATES: JSON.stringify(pageHistory()) },
  async redirects() {
    return ["", ".md"].map((suffix) => ({
      source: `/docs/guides/hyperjs-logging${suffix}`,
      destination: `/docs/guides/monorepo${suffix}`,
      permanent: true,
    }));
  },
});
