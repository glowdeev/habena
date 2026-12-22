import { createTRPCRouter } from "./trpc";

// Mount each entity router under its singular name, for example
// `comment: commentRouter` from `./router/comment`.
const appRouter = createTRPCRouter({});

type AppRouter = typeof appRouter;
export { appRouter };
export type { AppRouter };
