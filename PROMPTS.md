# AI prompts and schemas

## Prompt inventory

The only AI extraction prompt in the implementation is in `backend/src/services/workloadExtraction.service.ts`.

## Workload extraction prompt

```text
Extract one LLM workload from the user's description.
Return only JSON matching this shape:
{
  "workload": {
    "provider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "open-weight" | null,
    "modelId": string | null,
    "monthlyRequests": integer >= 0 | null,
    "inputTokens": integer >= 0 | null,
    "outputTokens": integer >= 0 | null,
    "taskType": "chat" | "extraction" | "summarisation" | "code" | "rag" | "agentic" | null,
    "quality": "frontier" | "good-enough" | "cheapest" | null,
    "cachePct": number 0-100 | null,
    "batchPct": number 0-100 | null
  },
  "inferredFields": ["provider", "modelId", ...]
}
Rules:
- Use null for values that cannot be established.
- Mark every value you estimate or infer in inferredFields.
- Do not mark explicitly stated values as inferred.
- Convert monthly usage to total monthly requests.
- Estimate input and output tokens only when necessary; otherwise use null.
- Use model IDs familiar from the provider, for example gpt-6.2-sol, claude-sonnet-5-5, gemini-3.8-flash, mistral-5-nano, deepseek-flash, or a hosted open-weight model name.
- Return no markdown or extra text.
```

The runtime prepends this prompt, then appends:

```text
User description:
<validated user description>
```

## AI generation configuration

| Setting           | Value                                           |
| ----------------- | ----------------------------------------------- |
| Provider          | Google Gemini                                   |
| Model             | `GEMINI_MODEL`, default `gemini-3.5-flash-lite` |
| Response format   | `application/json`                              |
| Maximum output    | `1024` tokens                                   |
| Request timeout   | `AI_REQUEST_TIMEOUT_MS`, default 20 seconds     |
| Description limit | 10-4000 characters                              |

## Extraction request schema

```typescript
z.object({
  description: z.string().trim().min(10).max(4000),
});
```

## Structured AI response schema

```typescript
const nullableNumber = z
  .number()
  .int()
  .nonnegative()
  .max(100_000_000)
  .nullable();
const nullableTokenCount = z
  .number()
  .int()
  .nonnegative()
  .max(1_000_000)
  .nullable();

z.object({
  workload: z.object({
    provider: z
      .enum([
        "openai",
        "anthropic",
        "google",
        "mistral",
        "deepseek",
        "open-weight",
      ])
      .nullable(),
    modelId: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .refine((modelId) => !modelId.includes("@"))
      .nullable(),
    monthlyRequests: nullableNumber,
    inputTokens: nullableTokenCount,
    outputTokens: nullableTokenCount,
    taskType: z
      .enum(["chat", "extraction", "summarisation", "code", "rag", "agentic"])
      .nullable(),
    quality: z.enum(["frontier", "good-enough", "cheapest"]).nullable(),
    cachePct: z.number().min(0).max(100).nullable(),
    batchPct: z.number().min(0).max(100).nullable(),
  }),
  inferredFields: z.array(
    z.enum([
      "provider",
      "modelId",
      "monthlyRequests",
      "inputTokens",
      "outputTokens",
      "taskType",
      "quality",
      "cachePct",
      "batchPct",
    ]),
  ),
});
```

## Cost calculation request schema

```typescript
z.object({
  id: z.string().optional(),
  provider: z.enum([
    "openai",
    "anthropic",
    "google",
    "mistral",
    "deepseek",
    "open-weight",
  ]),
  modelId: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine((modelId) => !modelId.includes("@")),
  monthlyRequests: z.number().int().positive().max(100_000_000),
  inputTokens: z.number().int().positive().max(1_000_000),
  outputTokens: z.number().int().positive().max(1_000_000),
  taskType: z.enum([
    "chat",
    "extraction",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  quality: z.enum(["frontier", "good-enough", "cheapest"]),
  cachePct: z.number().min(0).max(100),
  batchPct: z.number().min(0).max(100),
});
```

The cost batch is wrapped in an object containing `workloads` with 1-100 unique workload IDs.

## Lead capture schema

```typescript
z.object({
  publicId: z.string().uuid(),
  email: z.string().trim().email().max(254),
  companyName: z.string().trim().max(120).optional(),
  jobRole: z.string().trim().max(120).optional(),
  spendingBand: z
    .enum(["under-1k", "1k-10k", "10k-50k", "50k-100k", "over-100k"])
    .optional(),
  website: z.string().max(0).optional(),
});
```
