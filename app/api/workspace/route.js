import { env } from "cloudflare:workers";
import { workspaceAPI } from "../../../lib/api.mjs";
export const GET = () => workspaceAPI(env.DB).GET();
export const POST = (request) => workspaceAPI(env.DB).POST(request);
