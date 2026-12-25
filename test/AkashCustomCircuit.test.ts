import { expect } from "chai";
import { ethers } from "hardhat";
const snarkjs = require("snarkjs");

const OUT = "./circuits/AkashCustomCircuit/out/";

// Q = (A AND B) OR (NOT B)
const table = [
  { A: 0, B: 0, Q: 1 },
  { A: 0, B: 1, Q: 0 },
  { A: 1, B: 0, Q: 1 },
  { A: 1, B: 1, Q: 1 },
];

describe("AkashCustomCircuit", () => {
  let verifier: any;
  before(async () => {
    const Verifier = await ethers.getContractFactory("contracts/AkashCustomCircuitVerifier.sol:Verifier");
    verifier = await Verifier.deploy();
    await verifier.deployed();
  });
  after(async () => {
    await (globalThis as any).curve_bn128?.terminate();
  });

  async function prove(A: number, B: number) {
    const { proof: p, publicSignals } = await snarkjs.groth16.fullProve({ A, B }, OUT + "circuit.wasm", OUT + "AkashCustomCircuit.zkey");
    return {
      call: [p.pi_a.slice(0, 2), [p.pi_b[0].slice().reverse(), p.pi_b[1].slice().reverse()], p.pi_c.slice(0, 2)],
      Q: publicSignals[0],
    };
  }

  for (const { A, B, Q } of table)
    it(`A=${A} B=${B} gives Q=${Q}, and the contract accepts the proof`, async () => {
      const r = await prove(A, B);
      expect(r.Q).to.equal(String(Q));
      expect(await verifier.verifyProof(...r.call, [r.Q])).to.equal(true);
    });

  it("rejects a proof with the answer changed", async () => {
    const r = await prove(0, 1);
    expect(await verifier.verifyProof(...r.call, [1])).to.equal(false);
  });
});
