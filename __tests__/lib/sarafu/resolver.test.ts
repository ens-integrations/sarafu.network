import { beforeEach, describe, expect, it, vi } from "vitest";
import { mainnetPublicClient } from "~/config/viem.config.server";
import { getAddressFromENS } from "~/lib/sarafu/resolver";

vi.mock("~/env", () => ({
  env: {
    SARAFU_RESOLVER_API_URL: "https://api.example.com",
    SARAFU_RESOLVER_API_TOKEN: "test-token",
  },
}));

vi.mock("~/lib/trpc", () => ({ trpc: {} }));

vi.mock("~/config/viem.config.server", () => ({
  mainnetPublicClient: { getEnsAddress: vi.fn() },
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

const getEnsAddress = vi.mocked(mainnetPublicClient.getEnsAddress);
const address = "0x2222222222222222222222222222222222222222";

describe("getAddressFromENS", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("looks up sarafu.eth names in the Sarafu resolver API", async () => {
    mockFetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ ok: true, result: { address } }),
    });

    await expect(
      getAddressFromENS({ ensName: "alice.sarafu.eth" })
    ).resolves.toEqual({ address });
    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/resolve/alice.sarafu.eth",
      expect.anything()
    );
    expect(getEnsAddress).not.toHaveBeenCalled();
  });

  it("leaves input without a dot to the Sarafu resolver API", async () => {
    mockFetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ ok: true, result: { address } }),
    });

    await expect(
      getAddressFromENS({ ensName: address.slice(2) })
    ).resolves.toEqual({ address });
    expect(getEnsAddress).not.toHaveBeenCalled();
  });

  it("resolves other names through ENS on mainnet", async () => {
    getEnsAddress.mockResolvedValueOnce(address);

    await expect(
      getAddressFromENS({ ensName: "UR.integration-tests.eth" })
    ).resolves.toEqual({ address });
    expect(getEnsAddress).toHaveBeenCalledWith({
      name: "ur.integration-tests.eth",
    });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns null when a name is unregistered, invalid or fails to resolve", async () => {
    getEnsAddress.mockResolvedValueOnce(null);
    await expect(
      getAddressFromENS({ ensName: "unregistered.eth" })
    ).resolves.toBeNull();

    await expect(
      getAddressFromENS({ ensName: "in valid.eth" })
    ).resolves.toBeNull();

    getEnsAddress.mockRejectedValueOnce(new Error("RPC down"));
    await expect(
      getAddressFromENS({ ensName: "vitalik.eth" })
    ).resolves.toBeNull();
  });
});
