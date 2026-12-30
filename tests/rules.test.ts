import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import rules from '../rules.json' with { type: 'json' }

const SHORTEST_REASON = 20
const DATED = [
  /\d\s*(?:%|x\b|[kmg]i?b\b|(?:kilo|mega)?bytes|[nµm]s\b|(?:milli)?seconds|times|frames|stars|downloads)|\d\s+s\b/iu,
  /(?<!-)\b(?:alpha|beta|experimental|in preview|release candidate)\b(?! from \d{4})/iu
]
const TEXT_SCHEMA = z.string().min(1)
const STAYS_TRUE_SCHEMA = TEXT_SCHEMA.refine((text) => {
  return !DATED.some((pattern) => {
    return pattern.test(text)
  })
}, 'The next release makes it false')
const LIST_SCHEMA = z.strictObject({
  block: z.record(z.string(), STAYS_TRUE_SCHEMA).default({}),
  allow: z
    .array(
      z.union([
        TEXT_SCHEMA,
        z.strictObject({ name: TEXT_SCHEMA, why: STAYS_TRUE_SCHEMA })
      ])
    )
    .default([]),
  replace: z.record(
    z.string(),
    z.strictObject({
      with: STAYS_TRUE_SCHEMA,
      builtIn: z.literal(true).optional(),
      needs: z
        .strictObject({
          node: TEXT_SCHEMA.optional(),
          browsers: z
            .strictObject({
              chrome: TEXT_SCHEMA,
              firefox: TEXT_SCHEMA,
              safari: TEXT_SCHEMA
            })
            .optional()
        })
        .optional(),
      otherwise: STAYS_TRUE_SCHEMA.optional(),
      why: STAYS_TRUE_SCHEMA.min(SHORTEST_REASON),
      source: z.url({ protocol: /^https$/u })
    })
  )
})
const { replace, block } = LIST_SCHEMA.parse(rules)

describe('the list', () => {
  it('is in alphabetical order', () => {
    const names = [replace, block].map((rulesByName) => {
      return Object.keys(rulesByName)
    })

    expect(names).toStrictEqual(
      names.map((group) => {
        return group.toSorted()
      })
    )
  })

  it('never advises a package that it refuses', () => {
    const advised = Object.values(replace).flatMap(({ with: replacement }) => {
      return replacement.split(/[\s,]+/u)
    })

    expect(
      advised.filter((word) => {
        return Object.hasOwn(replace, word)
      })
    ).toStrictEqual([])
  })
})
