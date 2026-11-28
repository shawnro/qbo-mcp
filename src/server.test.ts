import { createRequire } from "node:module";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { createMcpServer } from "./server.js";

const packageMetadata = createRequire(import.meta.url)("../package.json") as { version: string };

describe("createMcpServer", () => {
  it("advertises the package version during MCP initialization", async () => {
    const server = createMcpServer();
    const client = new Client({ name: "test-client", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    try {
      await Promise.all([
        server.connect(serverTransport),
        client.connect(clientTransport),
      ]);

      expect(client.getServerVersion()).toEqual({
        name: "qbo-mcp",
        version: packageMetadata.version,
      });
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });
});
