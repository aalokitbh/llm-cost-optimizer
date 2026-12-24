import { handle, reply, reportUrl, rpc, snapshot, validId } from "../../../lib/reports/server";

export function POST(request: Request) {
    return handle(request, async (input, tag) => {
        const payload = snapshot(input);
        const id = await rpc("save_report", { tag, payload });
        if (id === null) return reply("limit", 429);
        if (!validId(id)) return reply("unavailable", 503);
        return reply("created", 201, reportUrl(id));
    });
}
