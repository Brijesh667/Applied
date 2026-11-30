import { asyncHandler } from "../utils/asyncHandler.js";
import { buildStats } from "../services/statsService.js";

export const getStats = asyncHandler(async (req, res) => {
  const stats = await buildStats(req.session.userId);
  res.status(200).json(stats);
});

export default getStats;
