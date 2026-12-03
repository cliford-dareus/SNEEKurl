import express from "express";
import {
  create,
  bulkCreate,
  deleteUrl,
  editUrl,
  getClicks,
  getUrl,
  getUrls,
  getUserLimits,
  visitUrl,
} from "../controllers/shortener";
import authorize from "../middlewares/authorization";
import guestOrAuth from "../middlewares/guestOrAuth";
import check_links_limiter_status from "../middlewares/check-user-limiter";
import { urlCreationRateLimiter, guestRateLimiter } from "../middlewares/rate-limiter";

const router = express.Router();

const conditionalRateLimit = (req: any, res: any, next: any) => {
  if (req.userType === "guest") {
    return guestRateLimiter(req, res, next);
  } else {
    return urlCreationRateLimiter(req, res, next);
  }
};

router.route("/urls").get(guestOrAuth, getUrls);
router.route("/create").post(guestOrAuth, conditionalRateLimit, check_links_limiter_status, create);
router.route("/bulk").post(guestOrAuth, conditionalRateLimit, check_links_limiter_status, bulkCreate);

router.route("/:short").get(visitUrl);
router.route("/url/:short").get(getUrl);

router.route("/clicks").get(authorize, getClicks);
router.route("/short/limits").get(authorize, getUserLimits);
router.route("/edit").put(authorize, editUrl);
router.route("/delete/:short").delete(authorize, deleteUrl);

export default router;
