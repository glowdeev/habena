import { createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod/v4";

interface PageSort {
  /** Text ranks use lexical keys; the date cursor format stays intact. */
  valueType?: "text";
  field: string;
  direction: "asc" | "desc";
}

interface DateCursor {
  value: string | null;
  id: string;
}

class Pagination {
  readonly pageInput = {
    cursor: z.string().max(2048).optional(),
    limit: z.number().int().min(1).max(100).default(20),
  };

  private readonly cursorSchema = z.strictObject({
    version: z.literal(1),
    scope: z.string().regex(/^[a-f0-9]{64}$/),
    value: z.uuid(),
    id: z.uuid(),
  });

  private readonly dateCursorSchema = z.strictObject({
    version: z.literal(2),
    scope: z.string().regex(/^[a-f0-9]{64}$/),
    sort: z.strictObject({
      field: z.string().min(1),
      direction: z.enum(["asc", "desc"]),
    }),
    value: z.iso.datetime({ precision: 6 }).nullable(),
    id: z.uuid(),
  });

  private readonly rankCursorSchema = this.dateCursorSchema.extend({
    version: z.literal(3),
    value: z.string().min(1).max(64),
  });

  decodePagerCursor(
    cursor: string | undefined,
    scope: string,
  ): string | undefined;
  decodePagerCursor(
    cursor: string | undefined,
    scope: string,
    sort: PageSort | undefined,
  ): string | DateCursor | undefined;
  decodePagerCursor(
    cursor: string | undefined,
    scope: string,
    sort?: PageSort,
  ): string | DateCursor | undefined {
    if (!cursor) return undefined;
    try {
      if (sort) {
        const schema =
          sort.valueType === "text"
            ? this.rankCursorSchema
            : this.dateCursorSchema;
        const data = schema.parse(
          JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")),
        );
        if (
          data.scope !== createHash("sha256").update(scope).digest("hex") ||
          data.sort.field !== sort.field ||
          data.sort.direction !== sort.direction
        )
          throw new Error("scope");
        return { value: data.value, id: data.id };
      }
      const data = this.cursorSchema.parse(
        JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")),
      );
      if (
        data.scope !== createHash("sha256").update(scope).digest("hex") ||
        data.value !== data.id
      )
        throw new Error("scope");
      return data.id;
    } catch {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid cursor" });
    }
  }

  buildPageResult<T extends { id: string }>(
    rows: T[],
    limit: number,
    scope: string,
    sort?: PageSort & { value: string | null },
  ) {
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    const nextCursor =
      rows.length > limit && last
        ? Buffer.from(
            JSON.stringify(
              sort
                ? {
                    version: sort.valueType === "text" ? 3 : 2,
                    scope: createHash("sha256").update(scope).digest("hex"),
                    sort: { field: sort.field, direction: sort.direction },
                    value: sort.value,
                    id: last.id,
                  }
                : {
                    version: 1,
                    scope: createHash("sha256").update(scope).digest("hex"),
                    value: last.id,
                    id: last.id,
                  },
            ),
          ).toString("base64url")
        : null;
    return { items, nextCursor };
  }
}

const pagination = new Pagination();

export { pagination };
