export type ArsenalIcon =
  | "globe"
  | "key"
  | "binary"
  | "terminal"
  | "fingerprint"
  | "radar"
  | "blocks"
  | "shapes";

export interface ArsenalDomain {
  id: string;
  index: string;
  title: string;
  icon: ArsenalIcon;
  summary: string;
  detail: string;
  topics: string[];
  /** Maps to the writeup category used by the archive. */
  writeupCategory: string;
}

/**
 * Domains the team explores through CTFs and study. This is a map of interest,
 * not a claim of certification, service offering or proficiency level.
 */
export const arsenalDomains: ArsenalDomain[] = [
  {
    id: "web-security",
    index: "01",
    title: "Web Security",
    icon: "globe",
    summary:
      "How web applications handle sessions, access control, input and browser trust, and where those assumptions fail.",
    detail:
      "We read source, trace requests and reason about authentication, authorization, injection and client-side flaws inside controlled challenge environments.",
    topics: ["Request pipelines", "Access control", "Client-side trust"],
    writeupCategory: "Web",
  },
  {
    id: "cryptography",
    index: "02",
    title: "Cryptography",
    icon: "key",
    summary:
      "The mathematics behind encryption, signatures and bespoke ciphers, and the shortcuts that appear when they are misused.",
    detail:
      "We work through classic and modern constructions, from XOR and RSA edge cases to custom block designs, focusing on why an implementation breaks rather than memorising a payload.",
    topics: ["Classic ciphers", "Public-key flaws", "Randomness"],
    writeupCategory: "Crypto",
  },
  {
    id: "reverse-engineering",
    index: "03",
    title: "Reverse Engineering",
    icon: "binary",
    summary:
      "Reading compiled programs, bytecode and firmware to recover how a system actually works.",
    detail:
      "Static and dynamic analysis help us map validation routines, recover hidden logic and understand a binary before deciding what to change or extract.",
    topics: ["Static analysis", "Debugging", "Obfuscation"],
    writeupCategory: "Reverse Engineering",
  },
  {
    id: "binary-exploitation",
    index: "04",
    title: "Binary Exploitation",
    icon: "terminal",
    summary:
      "Memory safety, calling conventions and control-flow primitives on deliberately vulnerable binaries.",
    detail:
      "We study how stack, heap and format-string bugs are found, measured and turned into reliable proof-of-concepts under the constraints of a challenge binary.",
    topics: ["Stack & heap", "ROP", "Mitigations"],
    writeupCategory: "Pwn",
  },
  {
    id: "digital-forensics",
    index: "05",
    title: "Digital Forensics",
    icon: "fingerprint",
    summary:
      "Recovering evidence from disks, memory, network captures, images and damaged or hidden data.",
    detail:
      "We examine artefacts carefully, preserve provenance and reconstruct what happened from fragments: file signatures, metadata, packet streams and volatile state.",
    topics: ["Disk & memory", "PCAP analysis", "Steganography"],
    writeupCategory: "Forensics",
  },
  {
    id: "osint",
    index: "06",
    title: "OSINT",
    icon: "radar",
    summary:
      "Turning public records, metadata and open sources into a careful, defensible picture.",
    detail:
      "We practise disciplined source tracking, geolocation and public-record research using only open material and verifiable clues.",
    topics: ["Geolocation", "Metadata", "Source verification"],
    writeupCategory: "OSINT",
  },
  {
    id: "blockchain-security",
    index: "07",
    title: "Blockchain Security",
    icon: "blocks",
    summary:
      "Reading smart contracts and tracing transactions to understand where on-chain trust assumptions break.",
    detail:
      "We review contract logic, access control and economic assumptions, then follow the transaction trail to see how a flaw could be exercised in a test environment.",
    topics: ["Smart contracts", "Transaction tracing", "Access control"],
    writeupCategory: "Blockchain",
  },
  {
    id: "miscellaneous",
    index: "08",
    title: "Miscellaneous",
    icon: "shapes",
    summary:
      "Puzzles that refuse one label: encodings, esolangs, signal analysis, game logic and unusual file formats.",
    detail:
      "Misc challenges reward patience and breadth. We keep a toolbox for encodings, signals, scripting and the strange edge cases that do not fit anywhere else.",
    topics: ["Encodings", "Esolangs", "Signals & scripting"],
    writeupCategory: "Miscellaneous",
  },
];
