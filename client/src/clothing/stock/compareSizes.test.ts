import { describe, expect, it } from "vitest"
import { compareSizes } from "./compareSizes"

function sorted(...sizes: string[]) {
  return [...sizes].sort(compareSizes)
}

describe("compareSizes", () => {
  it("orders letter sizes from small to large", () => {
    expect(sorted("XL", "S", "XXL", "XS", "M", "L")).toEqual([
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "XXL",
    ])
  })

  it("orders numbers by value, not by text", () => {
    expect(sorted("102", "98", "48")).toEqual(["48", "98", "102"])
  })

  it("puts sizes with an addition after the regular ones of their letter", () => {
    expect(sorted("M SOGR-7cm Arm", "L-0", "M-10", "M-2")).toEqual([
      "M-2",
      "M-10",
      "M SOGR-7cm Arm",
      "L-0",
    ])
  })

  it("puts letter sizes before numbers and keeps additions at their size", () => {
    expect(sorted("52", "XL", "m lang", "L/54", "M")).toEqual([
      "M",
      "m lang",
      "L/54",
      "XL",
      "52",
    ])
  })
})
