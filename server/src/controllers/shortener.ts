import { Request, Response } from "express";
import geoip from "geoip-lite";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcrypt";

import Short from "../models/short";
import User from "../models/user";
import Page from "../models/page";
import Click from "../models/clicks";
import Domain from "../models/domain";
import stripe from "../config/stripe";
import { fireWebhooks } from "../lib/webhook";

const BOT_PATTERNS = /bot|crawler|spider|crawling|facebookexternalhit|twitterbot|linkedinbot|whatsapp|slackbot|telegrambot|discordbot|applebot|googlebot|bingbot|yandexbot|baiduspider|duckduckbot|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|bytespider/i;

const isBot = (ua: string) => BOT_PATTERNS.test(ua);

const appendUtm = (longUrl: string, utm?: any): string => {
  if (!utm || Object.keys(utm).length === 0) return longUrl;
  try {
    const url = new URL(longUrl);
    if (utm.source) url.searchParams.set("utm_source", utm.source);
    if (utm.medium) url.searchParams.set("utm_medium", utm.medium);
    if (utm.campaign) url.searchParams.set("utm_campaign", utm.campaign);
    if (utm.term) url.searchParams.set("utm_term", utm.term);
    if (utm.content) url.searchParams.set("utm_content", utm.content);
    return url.toString();
  } catch {
    return longUrl;
  }
};

const resolveDestination = (url: any, req: Request): string => {
  // Deep link handling
  if (url.deepLink) {
    const ua = req.headers["user-agent"] || "";
    if (/iPhone|iPad|iPod/i.test(ua) && url.deepLink.ios) return url.deepLink.ios;
    if (/Android/i.test(ua) && url.deepLink.android) return url.deepLink.android;
    if (url.deepLink.fallback) return url.deepLink.fallback;
  }

  if (!url.routingRules || url.routingRules.length === 0) return url.longUrl;

  const userAgent = req.headers["user-agent"] || "";
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.socket.remoteAddress || "";
  const geo = geoip.lookup(ip);
  const country = geo?.country || "";

  for (const rule of url.routingRules) {
    if (rule.type === "device" && rule.condition === "mobile" && isMobile) return rule.destination;
    if (rule.type === "device" && rule.condition === "desktop" && !isMobile) return rule.destination;
    if (rule.type === "country" && rule.condition === country) return rule.destination;
    if (rule.type === "ab_split" && rule.weight) {
      if (Math.random() * 100 < rule.weight) return rule.destination;
    }
  }

  const defaultRule = url.routingRules.find((r: any) => r.type === "default");
  return defaultRule?.destination || url.longUrl;
};

const create = async (req: any, res: Response) => {
  try {
    const { longUrl, backhalf, password, expired_in, maxClicks, tags, campaign, utm, domain, routingRules, deepLink, socialPreview, analyticsRetentionDays } = req.body;

    if (!longUrl) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Enter a long URL" });

    try {
      const parsedUrl = new URL(longUrl);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("Unsupported URL protocol");
    } catch {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: "Enter a valid URL" });
    }

    const finalLongUrl = appendUtm(longUrl, utm);

    if (req.userType === "authenticated") {
      const user = req.user;
      const isUrlExist = await Short.findOne({ longUrl: finalLongUrl, user: user._id });
      if (isUrlExist) {
        return res.status(StatusCodes.BAD_REQUEST).json({ short: isUrlExist, message: "URL already exists" });
      }

      const createData: any = {
        longUrl: finalLongUrl,
        user: user._id,
        tags: tags || [],
        campaign,
        utm: utm || {},
        domain,
        routingRules: routingRules || [],
        deepLink,
        socialPreview,
        analyticsRetentionDays: analyticsRetentionDays || 90,
      };
      if (backhalf) createData.short = backhalf;
      if (password) createData.password = password;
      if (expired_in) createData.expired_in = new Date(expired_in);
      if (maxClicks) createData.maxClicks = maxClicks;

      const short = await Short.create(createData);

      if (user._id) {
        fireWebhooks(user._id.toString(), "link.created", { short: short.short, longUrl: short.longUrl });
      }

      return res.status(StatusCodes.OK).json({ short, limits: req.linkLimits || null });
    } else if (req.userType === "guest") {
      const guest = req.guest;
      const guestUrls = await Short.countDocuments({ guest: guest.client_id });
      if (guestUrls >= 5) {
        return res.status(StatusCodes.PAYMENT_REQUIRED).json({
          message: "Guest limit reached. Please sign up for more links.",
          current: guestUrls,
          limit: 5,
          upgradeRequired: true,
        });
      }

      const createData: any = {
        longUrl: finalLongUrl,
        expired_in: expired_in ? new Date(expired_in) : new Date(Date.now() + 30 * 60 * 1000),
        guest: guest.client_id,
        tags: tags || [],
        campaign,
        utm: utm || {},
        routingRules: routingRules || [],
        deepLink,
        socialPreview,
      };
      if (backhalf) createData.short = backhalf;
      if (password) createData.password = password;
      if (maxClicks) createData.maxClicks = maxClicks;

      const short = await Short.create(createData);
      return res.status(StatusCodes.OK).json({
        short,
        limits: { current: guestUrls + 1, limit: 5, remaining: 4 - guestUrls },
      });
    }

    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid user type" });
  } catch (error) {
    console.error("Link creation error:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Internal Server Error" });
  }
};

const bulkCreate = async (req: any, res: Response) => {
  try {
    const { urls } = req.body;
    if (!Array.isArray(urls) || urls.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: "Provide an array of URLs" });
    }
    if (urls.length > 100) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: "Maximum 100 links per bulk request" });
    }

    const results: any[] = [];
    const errors: any[] = [];

    for (const item of urls) {
      try {
        const { longUrl, backhalf, password, expired_in, maxClicks, tags, campaign, utm, domain, routingRules, deepLink, socialPreview } = item;
        if (!longUrl) {
          errors.push({ item, error: "Missing longUrl" });
          continue;
        }
        const finalLongUrl = appendUtm(longUrl, utm);

        let shortDoc;
        if (req.userType === "authenticated") {
          const createData: any = {
            longUrl: finalLongUrl,
            user: req.user._id,
            tags: tags || [],
            campaign,
            utm: utm || {},
            domain,
            routingRules: routingRules || [],
            deepLink,
            socialPreview,
          };
          if (backhalf) createData.short = backhalf;
          if (password) createData.password = password;
          if (expired_in) createData.expired_in = new Date(expired_in);
          if (maxClicks) createData.maxClicks = maxClicks;
          shortDoc = await Short.create(createData);
        } else {
          const guestUrls = await Short.countDocuments({ guest: req.guest.client_id });
          if (guestUrls >= 5) {
            errors.push({ item, error: "Guest limit reached" });
            continue;
          }
          const createData: any = {
            longUrl: finalLongUrl,
            expired_in: expired_in ? new Date(expired_in) : new Date(Date.now() + 30 * 60 * 1000),
            guest: req.guest.client_id,
            tags: tags || [],
            campaign,
            utm: utm || {},
            routingRules: routingRules || [],
            deepLink,
            socialPreview,
          };
          if (backhalf) createData.short = backhalf;
          if (password) createData.password = password;
          if (maxClicks) createData.maxClicks = maxClicks;
          shortDoc = await Short.create(createData);
        }
        results.push(shortDoc);
      } catch (err: any) {
        errors.push({ item, error: err.message });
      }
    }

    res.status(StatusCodes.OK).json({ created: results.length, results, errors });
  } catch (error) {
    console.error("Bulk create error:", error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Bulk create failed" });
  }
};

const getUrl = async (req: any, res: Response) => {
  const short = req.params.short;
  const url = await Short.findOne({ short }).select("-password");
  if (!url) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Link does not exist" });
  res.status(StatusCodes.OK).json({ short: url, message: "Link found" });
};

const getUrls = async (req: any, res: Response) => {
  const { page, skip, sort, clicks, limit, search, tag, campaign } = req.query;

  if (req.userType === "guest") {
    const guest = req.guest;
    const urls = await Short.find({ guest: guest.client_id }).select("-password");
    return res.status(StatusCodes.OK).json({ urls });
  }

  const user = await User.findOne({ _id: req.user._id });
  if (!user) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Something went wrong ... " });

  const filter: any = { user: user._id };
  if (search) filter.longUrl = { $regex: search, $options: "i" };
  if (tag) filter.tags = tag;
  if (campaign) filter.campaign = campaign;

  try {
    const urls = await Short.find(filter)
      .select("-password")
      .limit(Number(limit) || 50)
      .sort({ createdAt: sort || -1, totalClicks: clicks === "most_click" ? -1 : 1 })
      .exec();
    res.status(StatusCodes.OK).json({ urls });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({ message: "Something went wrong!" });
  }
};

const editUrl = async (req: Request, res: Response) => {
  const { id, longUrl, short: newShort, isShareable, password, expired_in, maxClicks, tags, campaign, utm, domain, routingRules, deepLink, socialPreview, analyticsRetentionDays } = req.body;

  const url = await Short.findById(id);
  if (!url) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Link does not exist" });

  const update: any = { $set: {} };
  if (longUrl !== undefined) update.$set.longUrl = appendUtm(longUrl, utm || url.utm);
  if (newShort !== undefined) update.$set.short = newShort;
  if (isShareable !== undefined) update.$set.isShareable = isShareable;
  if (expired_in !== undefined) update.$set.expired_in = expired_in ? new Date(expired_in) : null;
  if (maxClicks !== undefined) update.$set.maxClicks = maxClicks;
  if (tags !== undefined) update.$set.tags = tags;
  if (campaign !== undefined) update.$set.campaign = campaign;
  if (utm !== undefined) update.$set.utm = utm;
  if (domain !== undefined) update.$set.domain = domain;
  if (routingRules !== undefined) update.$set.routingRules = routingRules;
  if (deepLink !== undefined) update.$set.deepLink = deepLink;
  if (socialPreview !== undefined) update.$set.socialPreview = socialPreview;
  if (analyticsRetentionDays !== undefined) update.$set.analyticsRetentionDays = analyticsRetentionDays;

  if (password === null || password === "") {
    update.$unset = { password: "" };
  } else if (password) {
    const salt = await bcrypt.genSalt(10);
    update.$set.password = await bcrypt.hash(password, salt);
  }

  try {
    await Short.findByIdAndUpdate(id, update);
    res.status(StatusCodes.OK).json({ message: "Link updated" });
  } catch (err) {
    res.status(StatusCodes.BAD_REQUEST).json({ message: "Link could not be updated" });
  }
};

const visitUrl = async (req: Request, res: Response) => {
  const shortUrl = req.params.short;
  const providedPassword = req.query.password as string | undefined;
  const host = (req.headers.host || "").split(":")[0].toLowerCase();
  const userAgent = req.headers["user-agent"] || "";

  let url;
  if (host && !host.includes("localhost") && !host.includes("127.0.0.1")) {
    const domainDoc = await Domain.findOne({ domain: host, verified: true });
    if (domainDoc) {
      url = await Short.findOne({ short: shortUrl, domain: host });
    }
  }
  if (!url) {
    url = await Short.findOne({ short: shortUrl });
  }

  if (!url) return res.sendStatus(StatusCodes.BAD_REQUEST);

  // Social preview / Open Graph for bots
  if (isBot(userAgent) && url.socialPreview) {
    const title = url.socialPreview.title || "Short Link";
    const description = url.socialPreview.description || "";
    const image = url.socialPreview.image || "";
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta property="og:title" content="${title}" />
        <meta property="og:description" content="${description}" />
        <meta property="og:image" content="${image}" />
        <meta name="twitter:card" content="summary_large_image" />
        <title>${title}</title>
        <meta http-equiv="refresh" content="0;url=${url.longUrl}" />
      </head>
      <body>Redirecting...</body>
      </html>
    `);
  }

  if (url.expired_in && new Date() > url.expired_in) {
    return res.status(StatusCodes.GONE).send("This link has expired");
  }

  if (url.maxClicks && url.totalClicks >= url.maxClicks) {
    return res.status(StatusCodes.GONE).send("This link has reached its click limit");
  }

  if (url.password) {
    if (!providedPassword) return res.status(StatusCodes.FORBIDDEN).send("Link is protected by password");
    const isCorrect = await bcrypt.compare(providedPassword, url.password);
    if (!isCorrect) return res.status(StatusCodes.FORBIDDEN).send("Incorrect password");
  }

  // Bot filtering — still redirect but don't count
  const bot = isBot(userAgent);

  const destination = resolveDestination(url, req);

  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const ipAddress = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.headers["x-real-ip"] as string || req.socket.remoteAddress || "unknown";
  const geo = geoip.lookup(ipAddress);
  let referrer = req.headers.referer || "";
  let referrerDomain = "Direct";
  if (referrer) {
    try { referrerDomain = new URL(referrer).hostname; } catch { referrerDomain = "Unknown"; }
  }

  const clickMetadata = {
    country: geo?.country || "Unknown",
    isMobile,
    referrerDomain,
    browser: extractBrowser(userAgent),
    os: extractOS(userAgent),
    isBot: bot,
  };

  try {
    if (!bot) {
      await Promise.all([
        Short.updateOne({ _id: url._id }, { $inc: { totalClicks: 1 }, $set: { lastClick: new Date() } }),
        Click.create({
          user: url.user,
          guest: url.guest,
          link: url._id,
          date: new Date(),
          metadata: clickMetadata,
        }),
      ]);

      if (url.user) {
        fireWebhooks(url.user.toString(), "click", {
          short: url.short,
          longUrl: url.longUrl,
          metadata: clickMetadata,
        });
      }
    }

    return res.redirect(destination);
  } catch (error) {
    console.error("Visit tracking error:", error);
    return res.redirect(destination);
  }
};

const deleteUrl = async (req: any, res: Response) => {
  const user = req.user;
  const { short } = req.params;
  const url = await Short.findOne({ short });
  if (!url) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Link does not exist" });
  const isUser = await User.findOne({ _id: user?._id });
  if (!isUser) return res.status(StatusCodes.BAD_REQUEST).json({ message: "User does not exist" });
  if (url.user?.toString() !== isUser._id.toString()) {
    return res.status(StatusCodes.FORBIDDEN).json({ message: "You don't have permission to delete this link" });
  }
  try {
    const deletedShort = await Short.findOneAndDelete({ short });
    if (!deletedShort) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Link could not be deleted" });
    await Page.updateMany({ user: isUser._id }, { $pull: { links: { short: deletedShort._id } } });
    await Click.deleteMany({ link: deletedShort._id });

    fireWebhooks(isUser._id.toString(), "link.deleted", { short: deletedShort.short });

    res.status(StatusCodes.OK).json({ message: "Short deleted!" });
  } catch (err) {
    console.error("Delete URL error:", err);
    res.status(StatusCodes.BAD_REQUEST).json({ message: "Something went wrong!" });
  }
};

const getClicks = async (req: any, res: Response) => {
  try {
    const clicks = await Click.find({ user: req.user._id });
    return res.status(StatusCodes.OK).json({ clicks });
  } catch (err) {
    res.status(StatusCodes.BAD_REQUEST).json({ message: "Something went wrong!" });
  }
};

const getUserLimits = async (req: any, res: Response) => {
  try {
    const user = req.user;
    if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ message: "User not authenticated" });
    const linkCount = await Short.countDocuments({ user: user._id });
    let maxLinks = user.max_link || 5;
    let planName = "Free";
    let subscriptionStatus = "inactive";
    if (user.stripe_account_id) {
      try {
        const subscriptions = await stripe.subscriptions.list({ customer: user.stripe_account_id, status: "active", limit: 1 });
        if (subscriptions.data.length > 0) {
          const subscription = subscriptions.data[0];
          subscriptionStatus = subscription.status;
          const priceAmount = subscription.items.data[0]?.price?.unit_amount || 0;
          const priceInDollars = priceAmount / 100;
          if (priceInDollars === 10) { maxLinks = 100; planName = "Pro"; }
          else if (priceInDollars === 20) { maxLinks = 1000; planName = "Premium"; }
          if (user.max_link !== maxLinks) await User.findByIdAndUpdate(user._id, { max_link: maxLinks });
        }
      } catch (stripeError) {
        console.error("Stripe error in getUserLimits:", stripeError);
      }
    }
    res.status(StatusCodes.OK).json({
      limits: { links: { current: linkCount, limit: maxLinks, remaining: Math.max(0, maxLinks - linkCount) } },
      plan: { name: planName, subscriptionStatus },
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Failed to get user limits" });
  }
};

export { create, bulkCreate, getUrls, editUrl, visitUrl, getUrl, deleteUrl, getClicks, getUserLimits };

const extractBrowser = (userAgent: string): string => {
  if (userAgent.includes("Chrome")) return "Chrome";
  if (userAgent.includes("Firefox")) return "Firefox";
  if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) return "Safari";
  if (userAgent.includes("Edge")) return "Edge";
  if (userAgent.includes("Opera")) return "Opera";
  return "Other";
};

const extractOS = (userAgent: string): string => {
  if (userAgent.includes("Windows")) return "Windows";
  if (userAgent.includes("Mac OS")) return "macOS";
  if (userAgent.includes("Linux")) return "Linux";
  if (userAgent.includes("Android")) return "Android";
  if (userAgent.includes("iOS")) return "iOS";
  return "Other";
};
