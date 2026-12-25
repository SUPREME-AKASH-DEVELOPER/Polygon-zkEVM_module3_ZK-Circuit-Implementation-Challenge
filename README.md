# Zero-knowledge circuit with an on-chain verifier

A small circuit that lets you prove you know two secret bits, A and B, that give the answer Q, without showing what they are. A contract on the chain checks the proof.

```
A ──┐
    AND ──┐
B ──┤     OR ── Q
    NOT ──┘
```

`Q = (A AND B) OR (NOT B)`

| A | B | Q |
| --- | --- | --- |
| 0 | 0 | 1 |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

## Try it

```sh
npm install
npm run circuit   # compiles the circuit and writes the verifier contract
npm test          # proves all four rows, and checks that a changed answer is refused
npm run prove     # deploys the verifier on a local chain and checks one proof
```

Nothing here needs a wallet. To use a test network, put `ACCOUNT_PRIVATE_KEY` in a `.env` file and add `--network zkEVM` to the prove command. Use a key that holds no real money, and check first that the Cardona test network is still running.

## Where things are

| Path | What it is |
| --- | --- |
| `circuits/AkashCustomCircuit/circuit.circom` | The circuit, with its AND, NOT and OR gates |
| `circuits/AkashCustomCircuit/input.json` | The secret A and B used by `npm run prove` |
| `contracts/AkashCustomCircuitVerifier.sol` | The Groth16 verifier, written by the tool |
| `test/` | The truth table, proved and checked on a chain |

## Worth knowing

- This is a learning project. With only four possible inputs, anyone can guess the secrets, so it shows how the pieces fit and doesn't hide anything real.
- The proving key isn't made in a shared ceremony, so don't rely on it for anything valuable.
- The inputs aren't limited to 0 and 1 inside the circuit. A real one would add that rule.

Made for the Metacrafters Polygon course, starting from the [hardhat-circom](https://github.com/projectsophon/hardhat-circom) template.
